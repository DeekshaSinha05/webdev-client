"use client";

import { useState, useEffect } from "react";
import CourseCard from "./CourseCard";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const loadCourses = useCoursesStore(
    (state) => state.loadCourses
  );
  const addCourse = useCoursesStore(
    (state) => state.addCourse
  );
  const updateCourse = useCoursesStore(
    (state) => state.updateCourse
  );
  const deleteCourse = useCoursesStore(
    (state) => state.deleteCourse
  );

  const [course, setCourse] = useState<Course>(emptyCourse);
  const { currentUser } = useAccountContext();
  const [loading, setLoading] = useState(true);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [showAllCourses, setShowAllCourses] = useState(false);

  const isFaculty =
    currentUser?.role === "FACULTY" ||
    currentUser?.role === "ADMIN";

  const reload = async () => {
    await loadCourses();

    if (currentUser) {
      const mine = await client.findMyCourses();
      setEnrolledIds(
        mine.filter(Boolean).map((c: Course) => c._id)
      );
    } else {
      setEnrolledIds([]);
    }
  };

  useEffect(() => {
    setLoading(true);
    reload()
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [currentUser]);

  const onAddCourse = async () => {
    await addCourse(course);
    await reload();
  };

  const onUpdateCourse = async () => {
    await updateCourse(course);
    await reload();
  };

  const onDeleteCourse = async (courseId: string) => {
    await deleteCourse(courseId);
    await reload();
  };

  const visibleCourses =
    (showAllCourses && !isFaculty) || !currentUser
      ? courses
      : courses.filter((c) =>
          enrolledIds.includes(c._id)
        );

  return (
    <div id="wd-dashboard" className="flex-1 p-6">
      <div className="flex items-center justify-between">
        <h1
          id="wd-dashboard-title"
          className="mb-4 text-3xl font-bold"
        >
          Dashboard
        </h1>
        {currentUser?.role === "STUDENT" && <button
          type="button"
          id="wd-enrollments-toggle"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          onClick={() =>
            setShowAllCourses(!showAllCourses)
          }
        >
          {showAllCourses ? "My Courses" : "Enrollments"}
        </button>}
      </div>

      <hr className="border-gray-300" />

      {isFaculty && (
        <>
          <h5 className="flex flex-wrap items-center gap-2">
            New Course
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-add-new-course-click"
              onClick={onAddCourse}
            >
              Add
            </button>
            <button
              type="button"
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              id="wd-update-course-click"
              onClick={onUpdateCourse}
            >
              Update
            </button>
          </h5>

          <input
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.name}
            onChange={(e) =>
              setCourse({ ...course, name: e.target.value })
            }
            id="wd-course-name"
          />

          <textarea
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            rows={3}
            value={course.description}
            onChange={(e) =>
              setCourse({
                ...course,
                description: e.target.value,
              })
            }
            id="wd-course-description"
          />

          <input
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.number}
            onChange={(e) =>
              setCourse({ ...course, number: e.target.value })
            }
            id="wd-course-number"
          />

          <input
            type="date"
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.startDate?.slice(0, 10)}
            onChange={(e) =>
              setCourse({
                ...course,
                startDate: e.target.value,
              })
            }
            id="wd-course-start-date"
          />

          <hr className="border-gray-300" />
        </>
      )}

      <h2
        id="wd-dashboard-published"
        className="my-4 text-2xl font-bold"
      >
        Published Courses (
        {loading ? "..." : visibleCourses.length})
      </h2>

      <hr className="border-gray-300" />

      <div
        id="wd-dashboard-courses"
        className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {!loading &&
          visibleCourses.map((c) => (
            <CourseCard
              key={c._id}
              course={c}
              enrolledIds={enrolledIds}
              onChange={reload}
              onEdit={() => setCourse(c)}
              onDelete={() => onDeleteCourse(c._id)}
            />
          ))}
      </div>
    </div>
  );
}