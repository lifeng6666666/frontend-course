"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ProgressState {
  visited: Record<string, true>;
  experiments: Record<string, true>;
  quizzes: Record<string, true>;
  markVisited: (id: string) => void;
  markExperiment: (id: string) => void;
  markQuiz: (id: string) => void;
  resetProgress: () => void;
}

/**
 * 恢复清洗：浏览器里可能残留旧版本会话写入的进度数据——
 * 字段缺失、是数组/ null、甚至整体不是对象。这些坏数据一旦原样进入 store，
 * 渲染期的 s.visited[id] 就会抛 TypeError，整个应用白屏报
 * 「Application error: a client-side exception has occurred」。
 * 因此恢复时逐字段校验：只接受值为 true 的对象条目，其余一律回退为空记录。
 */
function asRecord(value: unknown): Record<string, true> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, true> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v === true) out[k] = true;
  }
  return out;
}

function sanitizeProgress(persisted: unknown) {
  const p =
    persisted && typeof persisted === "object"
      ? (persisted as Record<string, unknown>)
      : {};
  return {
    visited: asRecord(p.visited),
    experiments: asRecord(p.experiments),
    quizzes: asRecord(p.quizzes),
  };
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      visited: {},
      experiments: {},
      quizzes: {},
      markVisited: (id) =>
        set((s) =>
          s.visited[id] ? s : { visited: { ...s.visited, [id]: true } }
        ),
      markExperiment: (id) =>
        set((s) =>
          s.experiments[id]
            ? s
            : { experiments: { ...s.experiments, [id]: true } }
        ),
      markQuiz: (id) =>
        set((s) => (s.quizzes[id] ? s : { quizzes: { ...s.quizzes, [id]: true } })),
      resetProgress: () => set({ visited: {}, experiments: {}, quizzes: {} }),
    }),
    // skipHydration：不在模块加载时立即从 localStorage 恢复。
    // 同步恢复会让"已读/可学习"等进度 UI 参与客户端首次渲染，与 SSR 输出不一致，
    // 触发 React 水合告警（attributes didn't match）。改为水合完成后由 CourseApp 显式调用
    // useProgress.persist.rehydrate()。
    //
    // version + migrate + merge：三道防线保证旧数据/坏数据永远以合法形状进入 store——
    // - version 2：结构变更时递增，旧版本数据先经 migrate 清洗再合并（有效的旧进度会被保留）；
    // - migrate：版本不匹配时调用，sanitizeProgress 把任何形状清洗成合法进度；
    // - merge：版本匹配时也会经过同一清洗，兜住"版本对但字段损坏"的残留数据。
    {
      name: "course-progress-v1",
      version: 2,
      skipHydration: true,
      migrate: sanitizeProgress,
      merge: (persisted, current) => ({
        ...current,
        ...sanitizeProgress(persisted),
      }),
    }
  )
);
