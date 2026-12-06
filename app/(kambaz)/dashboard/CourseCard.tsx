import Link from "next/link";
import Image from "next/image";
import type { Course } from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";

export default function CourseCard({
  course,
  enrolledIds,
  onChange,
  onEdit,
  onDelete,
}: {
  course: Course;
  enrolledIds: string[];
  onChange: () => Promise<void>;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) {
  const { currentUser } = useAccountContext();

  const enrolled = currentUser
    ? enrolledIds.includes(course._id)
    : false;

  const isFaculty =
    currentUser?.role === "FACULTY" ||
    currentUser?.role === "ADMIN";

  const onEnroll = async () => {
    await client.enroll("current", course._id);
    await onChange();
  };

  const onUnenroll = async () => {
    await client.unenroll("current", course._id);
    await onChange();
  };

  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      <Link
        href={`/courses/${course._id}/home`}
        className="wd-dashboard-course-link block text-neutral-900 no-underline"
        onClick={(event) => {
          if (!currentUser || !enrolled) {
            event.preventDefault();
          }
        }}
      >
        <Image
          src={course.image}
          width={300}
          height={160}
          alt={course.name}
          className="h-40 w-full object-cover"
        />

        <div className="p-4">
          <h5 className="wd-dashboard-course-title m-0 mb-2 truncate text-lg font-semibold whitespace-nowrap">
            {course.name}
          </h5>

          <p className="wd-dashboard-course-description m-0 mb-3 h-[100px] overflow-hidden text-sm text-neutral-600">
            {course.description}
          </p>

          <button
            type="button"
            className="inline-flex items-center justify-center rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            Go
          </button>

          {isFaculty && (
            <>
              <button
                type="button"
                id="wd-edit-course-click"
                className="ms-2 inline-flex items-center justify-center rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
                onClick={(event) => {
                  event.preventDefault();
                  onEdit();
                }}
              >
                Edit
              </button>

              <button
                type="button"
                id="wd-delete-course-click"
                className="ms-2 inline-flex items-center justify-center rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
                onClick={(event) => {
                  event.preventDefault();
                  onDelete();
                }}
              >
                Delete
              </button>
            </>
          )}

          {currentUser?.role === "STUDENT" && (
            <button
              type="button"
              className={`ms-2 inline-flex items-center justify-center rounded px-3 py-1.5 text-sm font-medium text-white ${
                enrolled ? "bg-red-600" : "bg-green-600"
              }`}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();

                if (enrolled) {
                  onUnenroll();
                } else {
                  onEnroll();
                }
              }}
            >
              {enrolled ? "Unenroll" : "Enroll"}
            </button>
          )}
        </div>
      </Link>
    </div>
  );
}