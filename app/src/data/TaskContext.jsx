import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { fbFetch, fbUpdate } from './firebase';
import { requestCompletionJwt } from './jwt';

const TaskContext = createContext(null);

export function useTaskContext() {
  return useContext(TaskContext);
}

export function TaskProvider({ currentUser, dataGateSession, children }) {
  const [studyKey, setStudyKey] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [taskProgress, setTaskProgress] = useState([]);
  const [allCompleted, setAllCompleted] = useState(false);
  const [taskStartTime, setTaskStartTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dataGateRedirectUrl, setDataGateRedirectUrl] = useState(null);

  // Load active study + tasks on mount
  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    async function init() {
      setLoading(true);

      // Check if user already has study/progress data
      const stored = currentUser;
      let sKey = stored?.studyKey || null;
      let savedProgress = stored?.taskProgress || [];
      let savedIndex = stored?.currentTaskIndex || 0;
      let savedCompleted = stored?.allTasksCompleted || false;

      // If no study key yet, find active study
      if (!sKey) {
        const studies = await fbFetch('onboarding_studies');
        const active = studies.find((s) => s.active);
        if (active) {
          sKey = active._key;
        }
      }

      if (!sKey) {
        setLoading(false);
        return; // No active study
      }

      setStudyKey(sKey);

      // Fetch tasks for this study
      const allTasks = await fbFetch(`onboarding_tasks/${sKey}`);
      const activeTasks = allTasks
        .filter((t) => t.active !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0));

      setTasks(activeTasks);
      setTaskProgress(savedProgress);
      setCurrentTaskIndex(savedIndex);
      setAllCompleted(savedCompleted);
      setTaskStartTime(savedCompleted ? null : Date.now());
      setLoading(false);
    }

    init();
  }, [currentUser]);

  // ── Click tracking ──
  const clickLogRef = useRef([]);

  useEffect(() => {
    function buildSelector(el) {
      if (!el || el === document.body || el === document.documentElement) return 'body';
      const parts = [];
      let cur = el;
      for (let depth = 0; cur && cur !== document.body && depth < 5; depth++) {
        let tag = cur.tagName.toLowerCase();
        if (cur.id) { parts.unshift(tag + '#' + cur.id); break; }
        if (cur.className && typeof cur.className === 'string') {
          const cls = cur.className.trim().split(/\s+/).slice(0, 2).join('.');
          if (cls) tag += '.' + cls;
        }
        parts.unshift(tag);
        cur = cur.parentElement;
      }
      return parts.join(' > ');
    }

    function handleClick(e) {
      if (allCompleted) return;
      if (!tasks.length || currentTaskIndex >= tasks.length) return;

      const rect = document.documentElement;
      const entry = {
        x: Math.round(e.clientX),
        y: Math.round(e.clientY),
        px: +(e.clientX / (rect.clientWidth || 1)).toFixed(4),
        py: +(e.clientY / (rect.clientHeight || 1)).toFixed(4),
        tag: e.target.tagName.toLowerCase(),
        text: (e.target.textContent || '').trim().slice(0, 60),
        selector: buildSelector(e.target),
        url: location.pathname,
        t: Date.now(),
      };
      clickLogRef.current.push(entry);
    }

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [allCompleted, tasks, currentTaskIndex]);

  // ── Comments ──
  const commentsRef = useRef([]);

  const addComment = useCallback((text) => {
    if (allCompleted || !tasks.length) return;
    const entry = {
      text: text.trim(),
      t: Date.now(),
      url: location.pathname,
    };
    commentsRef.current.push(entry);

    // Save pending comments to Firebase immediately (under pendingComments field)
    // so they aren't lost if user closes browser before completing the task.
    // On task advance, comments are moved into taskProgress entry.
    if (currentUser._firebaseKey && studyKey) {
      const allComments = [...commentsRef.current];
      fbUpdate(
        `onboarding_participants/${studyKey}/${currentUser._firebaseKey}`,
        { pendingComments: allComments }
      );
    }
  }, [allCompleted, tasks, currentTaskIndex, currentUser, studyKey]);

  // Advance to next task (shared logic for complete & skip)
  const advanceTask = useCallback((status) => {
    if (allCompleted || !tasks.length) return;

    const task = tasks[currentTaskIndex];
    if (!task) return;

    const now = Date.now();
    const duration = taskStartTime ? now - taskStartTime : 0;

    const clicks = [...clickLogRef.current];
    clickLogRef.current = [];

    const comments = [...commentsRef.current];
    commentsRef.current = [];

    const progressEntry = {
      taskKey: task._key,
      title: task.title,
      completedAt: new Date().toISOString(),
      durationMs: duration,
      status, // 'completed' | 'skipped'
      clicks,
      comments,
    };

    const newProgress = [...taskProgress, progressEntry];
    const nextIndex = currentTaskIndex + 1;
    const isLast = nextIndex >= tasks.length;

    setTaskProgress(newProgress);
    setCurrentTaskIndex(nextIndex);
    setAllCompleted(isLast);
    setTaskStartTime(isLast ? null : Date.now());

    // Save to localStorage
    const updatedUser = {
      ...currentUser,
      studyKey,
      taskProgress: newProgress,
      currentTaskIndex: nextIndex,
      allTasksCompleted: isLast,
    };
    localStorage.setItem('onboarding_current_user', JSON.stringify(updatedUser));

    // Save to Firebase
    if (currentUser._firebaseKey && studyKey) {
      fbUpdate(`onboarding_participants/${studyKey}/${currentUser._firebaseKey}`, {
        taskProgress: newProgress,
        currentTaskIndex: nextIndex,
        allTasksCompleted: isLast,
        pendingComments: null, // clear pending comments (moved into taskProgress)
        ...(isLast ? { allTasksCompletedAt: new Date().toISOString() } : {}),
      });
    }

    // ── Data Gate integration: generate JWT & redirect ──
    if (isLast && dataGateSession?.redirect_url) {
      const completedCount = newProgress.filter(e => e.status === 'completed').length;
      const skippedCount = newProgress.filter(e => e.status === 'skipped').length;
      const totalMs = newProgress.reduce((s, e) => s + (e.durationMs || 0), 0);
      const totalClicks = newProgress.reduce((s, e) => s + (e.clicks?.length || 0), 0);

      const claims = {
        sub: dataGateSession.sub || currentUser._firebaseKey || String(currentUser.id),
        study_id: dataGateSession.study_id || studyKey,
        status: skippedCount === 0 ? 'completed' : 'partial',
        jti: `${currentUser._firebaseKey || currentUser.id}-${Date.now()}`,
        completed_at: Math.floor(Date.now() / 1000),
        summary: {
          tasks_total: tasks.length,
          tasks_completed: completedCount,
          tasks_skipped: skippedCount,
          total_duration_ms: totalMs,
          total_clicks: totalClicks,
          participant_grade: currentUser.grade || null,
          participant_position: currentUser.position || null,
        },
      };

      requestCompletionJwt(claims).then((jwt) => {
        console.log('[DataGate] Completion JWT generated:', jwt);

        // Save JWT in Firebase for admin dashboard access
        if (currentUser._firebaseKey && studyKey) {
          fbUpdate(`onboarding_participants/${studyKey}/${currentUser._firebaseKey}`, {
            completionJwt: jwt,
          });
        }

        // Build redirect URL with token + state
        const redirectUrl = new URL(dataGateSession.redirect_url);
        redirectUrl.searchParams.set('token', jwt);
        if (dataGateSession.state) {
          redirectUrl.searchParams.set('state', dataGateSession.state);
        }

        console.log('[DataGate] Redirect URL ready:', redirectUrl.toString());

        // Сохраняем URL для кнопки в модалке (не делаем автоматический редирект)
        setDataGateRedirectUrl(redirectUrl.toString());
      }).catch((err) => {
        console.error('[DataGate] Failed to create completion JWT:', err);
      });
    }
  }, [allCompleted, tasks, currentTaskIndex, taskStartTime, taskProgress, currentUser, studyKey, dataGateSession]);

  // ── If study was already completed AND we have a Data Gate session, re-generate redirect URL ──
  useEffect(() => {
    if (!allCompleted || !dataGateSession?.redirect_url || dataGateRedirectUrl) return;
    if (!currentUser) return;

    // Re-generate completion JWT for the redirect button
    const progress = currentUser.taskProgress || taskProgress;
    const completedCount = progress.filter(e => e.status === 'completed').length;
    const skippedCount = progress.filter(e => e.status === 'skipped').length;
    const totalMs = progress.reduce((s, e) => s + (e.durationMs || 0), 0);
    const totalClicks = progress.reduce((s, e) => s + (e.clicks?.length || 0), 0);

    const claims = {
      sub: dataGateSession.sub || currentUser._firebaseKey || String(currentUser.id),
      study_id: dataGateSession.study_id || studyKey,
      status: skippedCount === 0 ? 'completed' : 'partial',
      jti: `${currentUser._firebaseKey || currentUser.id}-${Date.now()}`,
      completed_at: Math.floor(Date.now() / 1000),
      summary: {
        tasks_total: tasks.length || progress.length,
        tasks_completed: completedCount,
        tasks_skipped: skippedCount,
        total_duration_ms: totalMs,
        total_clicks: totalClicks,
        participant_grade: currentUser.grade || null,
        participant_position: currentUser.position || null,
      },
    };

    requestCompletionJwt(claims).then((jwt) => {
      console.log('[DataGate] Re-generated completion JWT for redirect button');
      const redirectUrl = new URL(dataGateSession.redirect_url);
      redirectUrl.searchParams.set('token', jwt);
      if (dataGateSession.state) {
        redirectUrl.searchParams.set('state', dataGateSession.state);
      }
      setDataGateRedirectUrl(redirectUrl.toString());
    }).catch((err) => {
      console.error('[DataGate] Failed to re-generate completion JWT:', err);
    });
  }, [allCompleted, dataGateSession, dataGateRedirectUrl, currentUser, studyKey, tasks, taskProgress]);

  // Complete current task
  const completeCurrentTask = useCallback(() => advanceTask('completed'), [advanceTask]);

  // Skip current task (couldn't complete)
  const skipCurrentTask = useCallback(() => advanceTask('skipped'), [advanceTask]);

  const currentTask = !allCompleted && tasks.length > 0 ? tasks[currentTaskIndex] : null;

  return (
    <TaskContext.Provider
      value={{
        studyKey,
        tasks,
        currentTask,
        currentTaskIndex,
        totalTasks: tasks.length,
        taskProgress,
        allCompleted,
        completeCurrentTask,
        skipCurrentTask,
        addComment,
        loading,
        dataGateRedirectUrl,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}
