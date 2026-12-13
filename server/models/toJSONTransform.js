// One shared toJSON configuration for every model:
// expose `id` instead of `_id` and never send `__v` to the client.
export const toJSONOptions = {
  versionKey: false,
  transform(doc, ret) {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    return ret;
  },
};
