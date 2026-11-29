import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function ModulesDao() {
  function findModulesForCourse(courseId) {
    return model.find({ course: courseId });
  }
  function findModuleById(moduleId) {
    return model.findById(moduleId);
  }
  function createModule(module) {
    const { _id, ...rest } = module;
    const newModule = { lessons: [], ...rest, _id: uuidv4() };
    return model.create(newModule);
  }
  function deleteModule(moduleId) {
    return model.deleteOne({ _id: moduleId });
  }
  function updateModule(moduleId, moduleUpdates) {
    const { _id, __v, ...updates } = moduleUpdates;
    return model.updateOne({ _id: moduleId }, { $set: updates });
  }
  return {
    findModulesForCourse,
    findModuleById,
    createModule,
    deleteModule,
    updateModule,
  };
}
