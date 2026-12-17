import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { DraftState, Item } from "../types";

export const restoreDraft = (item: Item): Item => {
  const savedItem = { ...item, params: item.params ?? {} };
  try {
    const stored = localStorage.getItem(`draft_${item.id}`);
    const draft = stored ? (JSON.parse(stored) as Partial<Item> | null) : null;
    if (!draft || draft.id !== item.id) return savedItem;

    // The numeric route ID can be reused after a deletion or a database reset.
    const sameItem = draft._id
      ? draft._id === item._id
      : draft.createdAt === item.createdAt;
    if (!sameItem) return savedItem;

    const category = draft.category ?? item.category;
    return {
      ...savedItem,
      category,
      title: draft.title ?? item.title,
      description: draft.description ?? item.description,
      price: draft.price ?? item.price,
      params:
        category === item.category
          ? { ...savedItem.params, ...draft.params }
          : (draft.params ?? {}),
    };
  } catch {
    return savedItem;
  }
};

const loadDrafts = (): DraftState => {
  const drafts: DraftState = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("draft_")) {
      const id = key.replace("draft_", "");
      try {
        const saved = localStorage.getItem(key);
        if (saved) {
          drafts[id] = JSON.parse(saved) as Partial<Item>;
        }
      } catch (err) {
        console.log(err);
      }
    }
  }

  return drafts;
};

const initialState: DraftState = loadDrafts();

const DraftsSlice = createSlice({
  name: "drafts",
  initialState,
  reducers: {
    saveDraft: (
      state,
      action: PayloadAction<{ id: string; data: Partial<Item> }>,
    ) => {
      const { id, data } = action.payload;
      state[id] = { ...state[id], ...data };
      localStorage.setItem(`draft_${id}`, JSON.stringify(state[id]));
    },
    clearDraft: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      delete state[id];
      localStorage.removeItem(`draft_${id}`);
    },
    clearAllDrafts: () => {
      return {};
    },
  },
});

export const { saveDraft, clearDraft, clearAllDrafts } = DraftsSlice.actions;
export default DraftsSlice.reducer;
