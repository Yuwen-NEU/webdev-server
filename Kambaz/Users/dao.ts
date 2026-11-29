import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function UsersDao() {
  const findAllUsers = () => model.find();
  const findUserById = (userId) => model.findById(userId);
  const findUserByUsername = (username) =>
    model.findOne({ username: username });
  const findUserByCredentials = (username, password) =>
    model.findOne({ username, password });
  const findUsersByRole = (role) => model.find({ role });
  const findUsersByPartialName = (partialName) => {
    const regex = new RegExp(partialName, "i");
    return model.find({
      $or: [
        { firstName: { $regex: regex } },
        { lastName: { $regex: regex } },
      ],
    });
  };
  const updateUser = (userId, user) => {
    // _id is immutable; __v is Mongoose bookkeeping the client may echo back.
    const { _id, __v, ...updates } = user;
    return model.updateOne({ _id: userId }, { $set: updates });
  };
  const deleteUser = (userId) => model.findByIdAndDelete(userId);
  const createUser = (user) => {
    // Drop any leftover _id (empty string, copied id) before assigning a new one.
    const { _id, ...rest } = user;
    const newUser = { ...rest, _id: uuidv4() };
    return model.create(newUser);
  };
  return {
    createUser,
    findAllUsers,
    findUserById,
    findUserByUsername,
    findUserByCredentials,
    findUsersByRole,
    findUsersByPartialName,
    updateUser,
    deleteUser,
  };
}
