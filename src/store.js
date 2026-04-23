import { configureStore } from "@reduxjs/toolkit";
import interactionReducer from "./interactionslice";

export const store = configureStore({
  reducer: {
    interaction: interactionReducer
  }
});