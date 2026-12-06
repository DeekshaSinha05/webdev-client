import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const api = axios.create({ baseURL: `${HTTP_SERVER}/api`, withCredentials: true });
export const findAllCourses = async () => (await api.get("/courses")).data;
export const findCourseById = async (courseId: string) => (await api.get(`/courses/${courseId}`)).data;
export const findCoursesForUser = async (userId: string) => (await api.get(`/users/${userId}/courses`)).data;
export const createCourse = async (course: object) => (await api.post("/courses", course)).data;
export const updateCourse = async (course: { _id: string }) => (await api.put(`/courses/${course._id}`, course)).data;
export const deleteCourse = async (courseId: string) => (await api.delete(`/courses/${courseId}`)).data;
export const findModulesForCourse = async (courseId: string) => (await api.get(`/courses/${courseId}/modules`)).data;
export const createModuleForCourse = async (courseId: string, module: object) => (await api.post(`/courses/${courseId}/modules`, module)).data;
export const updateModule = async (module: { _id: string }) => (await api.put(`/modules/${module._id}`, module)).data;
export const deleteModule = async (moduleId: string) => (await api.delete(`/modules/${moduleId}`)).data;
export const findAssignmentsForCourse = async (courseId: string) => (await api.get(`/courses/${courseId}/assignments`)).data;
export const createAssignment = async (courseId: string, assignment: object) => (await api.post(`/courses/${courseId}/assignments`, assignment)).data;
export const updateAssignment = async (assignment: { _id: string }) => (await api.put(`/assignments/${assignment._id}`, assignment)).data;
export const deleteAssignment = async (id: string) => (await api.delete(`/assignments/${id}`)).data;
export const findAllEnrollments = async () => (await api.get("/enrollments")).data;
export const enroll = async (userId: string, courseId: string) => (await api.post(`/users/${userId}/courses/${courseId}`)).data;
export const unenroll = async (userId: string, courseId: string) => (await api.delete(`/users/${userId}/courses/${courseId}`)).data;
export const findMyCourses = async () =>
  (await api.get("/users/current/courses")).data;

export const findUsersForCourse = async (courseId: string) =>
  (await api.get(`/courses/${courseId}/users`)).data;