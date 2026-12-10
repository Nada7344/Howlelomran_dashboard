// Gives a display order to sections, items and buttons that were just added in the page editor.
//
// The public pages sort sections by their `order` number. The dashboard adds a new row with an empty
// order, which is saved as 0, so a new section would jump to the top of the page. This hook runs before
// the page is saved and puts every new row after the existing ones.
//
// The dashboard sends the form as flat keys ("sections.2.title", "sections.2.items.0.order"), with empty
// numbers either missing or as "". A nested payload ({ sections: [{ items: [...] }] }) is handled too.
// Rows that already have an order (including 0) are left exactly as they are.

const isBlank = (value) => value === undefined || value === null || value === "";
const hasOrder = (value) => !isBlank(value) && Number.isFinite(Number(value));

// Orders are 1, 2, 3... for sections (as in the seed) and 0, 1, 2... for items and buttons.
const FIRST_ORDER = Object.freeze({ sections: 1, items: 0, buttons: 0 });

// Given the current orders of a list (undefined = no order yet), returns the order each row should have.
export const nextOrders = (orders, firstOrder) => {
    const known = orders.filter(hasOrder).map(Number);
    let next = known.length ? Math.max(...known) + 1 : firstOrder;
    return orders.map((order) => (hasOrder(order) ? Number(order) : next++));
};

// ---- nested payload: { sections: [{ order, items: [{ order }], buttons: [...] }] } ----

const fillNestedList = (list, kind) => {
    if (!Array.isArray(list)) return;
    const orders = nextOrders(list.map((row) => row?.order), FIRST_ORDER[kind]);
    list.forEach((row, index) => {
        if (!row || typeof row !== "object") return;
        row.order = orders[index];
        if (kind === "sections") {
            fillNestedList(row.items, "items");
            fillNestedList(row.buttons, "buttons");
        }
    });
};

// ---- flat payload: { "sections.0.title": "...", "sections.0.items.1.order": "3" } ----

const rowIndexes = (payload, listPath) => {
    const prefix = `${listPath}.`;
    const indexes = new Set();
    for (const key of Object.keys(payload)) {
        if (!key.startsWith(prefix)) continue;
        const match = key.slice(prefix.length).match(/^(\d+)(?:\.|$)/);
        if (match) indexes.add(Number(match[1]));
    }
    return [...indexes].sort((a, b) => a - b);
};

// A row nobody typed anything into is sent as the single key "sections.3" with this placeholder.
// It cannot sit next to "sections.3.order", so the placeholder is dropped once the row gets an order.
const EMPTY_OBJECT_PLACEHOLDER = "__FORM_VALUE_EMPTY_OBJECT__";

const fillFlatList = (payload, listPath, kind) => {
    const indexes = rowIndexes(payload, listPath);
    const orders = nextOrders(indexes.map((index) => payload[`${listPath}.${index}.order`]), FIRST_ORDER[kind]);
    indexes.forEach((index, position) => {
        if (payload[`${listPath}.${index}`] === EMPTY_OBJECT_PLACEHOLDER) delete payload[`${listPath}.${index}`];
        payload[`${listPath}.${index}.order`] = String(orders[position]);
        if (kind === "sections") {
            fillFlatList(payload, `${listPath}.${index}.items`, "items");
            fillFlatList(payload, `${listPath}.${index}.buttons`, "buttons");
        }
    });
};

// Changes the payload in place and returns it.
export const fillMissingOrders = (payload) => {
    if (!payload || typeof payload !== "object") return payload;
    if (Array.isArray(payload.sections)) fillNestedList(payload.sections, "sections");
    else fillFlatList(payload, "sections", "sections");
    return payload;
};

// AdminJS `before` hook for the page "new" and "edit" actions. Only POST requests carry a form.
export const assignSectionOrder = async (request) => {
    if (request.method?.toLowerCase() !== "post") return request;
    fillMissingOrders(request.payload);
    return request;
};
