/** Something planned, as the form takes it. */
export const toFormItem = ({ id, title, day, startTime, endTime, notes, done, topic, friendIds, about }) => ({ id, title, day, startTime, endTime, notes, done, topic, friendIds, withIds: about.friendIds });
