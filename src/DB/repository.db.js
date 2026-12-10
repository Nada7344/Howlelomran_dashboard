// Small helpers over Mongoose models, so modules do not repeat the same query code.

const applyOptions = (query, { select, populate, sort, lean = true } = {}) => {
    if (select) query.select(select);
    if (populate) query.populate(populate);
    if (sort) query.sort(sort);
    if (lean) query.lean();

    return query;
};

export const create = ({ model, data }) => model.create(data);

export const findById = ({ model, id, ...options }) =>
    applyOptions(model.findById(id), options).exec();

export const findOne = ({ model, filter = {}, ...options }) =>
    applyOptions(model.findOne(filter), options).exec();

export const find = ({ model, filter = {}, ...options }) =>
    applyOptions(model.find(filter), options).exec();

// Lists always come back in the same order (the manual order field first), so pages do not repeat or skip items.
export const paginate = async ({ model, filter = {}, page = 1, size = 10, sort = { order: 1, _id: 1 }, ...options }) => {
    const limit = Math.min(100, Math.max(1, Math.floor(Number(size)) || 10));
    const currentPage = Math.max(1, Math.floor(Number(page)) || 1);

    const [docsCount, result] = await Promise.all([
        model.countDocuments(filter),
        applyOptions(
            model.find(filter).sort(sort).skip((currentPage - 1) * limit).limit(limit),
            options,
        ).exec(),
    ]);

    return {
        docsCount,
        limit,
        pages: Math.ceil(docsCount / limit),
        currentPage,
        result,
    };
};

export const updateOne = ({ model, filter = {}, update, options = {} }) =>
    model.updateOne(filter, update, { runValidators: true, ...options }).exec();

export const findOneAndUpdate = ({ model, filter = {}, update, options = {} }) =>
    model
        .findOneAndUpdate(filter, update, { new: true, runValidators: true, ...options })
        .lean()
        .exec();

export const deleteOne = ({ model, filter = {} }) => model.deleteOne(filter).exec();
