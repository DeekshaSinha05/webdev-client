"use client";

import { create } from "zustand";
import * as client from "../courses/client";

export type Enrollment = {
  _id: string;
  user: string;
  course: string;
};

type EnrollmentsStore = {
  enrollments: Enrollment[];
  loadEnrollments: () => Promise<void>;
  enroll: (
    userId: string,
    courseId: string
  ) => Promise<void>;
  unenroll: (
    userId: string,
    courseId: string
  ) => Promise<void>;
};

export const useEnrollmentsStore =
  create<EnrollmentsStore>((set) => ({
    enrollments: [],

    loadEnrollments: async () => {
      const enrollments = await client.findAllEnrollments();
      set({ enrollments });
    },

    enroll: async (userId, courseId) => {
      await client.enroll(userId, courseId);
      const enrollments = await client.findAllEnrollments();
      set({ enrollments });
    },

    unenroll: async (userId, courseId) => {
      await client.unenroll(userId, courseId);
      const enrollments = await client.findAllEnrollments();
      set({ enrollments });
    },
  }));