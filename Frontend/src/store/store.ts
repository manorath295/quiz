import { quizApi } from "@/features/api/quizApi";
import { configureStore } from "@reduxjs/toolkit";


export const store = configureStore({
  reducer: {
    [quizApi.reducerPath]: quizApi.reducer,
    // if later you add normal slices: someSlice: someSlice.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(quizApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
