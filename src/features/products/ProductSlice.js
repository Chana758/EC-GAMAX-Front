import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import productApi from "../../api/productApi";
import categoryApi from "../../api/categoryApi";
import { mapProducts } from "../../../utils/mapProduct";
import { searchProducts } from "../../../utils/searchProducts";

// Load the whole catalog once (Piblic API returns max 50 per pag)
export const fetchProducts = createAsyncThunk("products/fetch", async (_, { rejectWithValue }) => {
  try {
    let page=1;
    let last =1;
    let all = [];
    do{
      const {items,meta} = await productApi.list({page,per_page:50});
      all = all.concat(items);
      last = meta?.last_page?? 1;
      page +=1;
    }
    while(page <= last);
      return mapProducts(all).filter((p) => p.variants.length > 0);
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err.message);
    }
   
});

// Load the whole catalog once (Piblic API returns max 50 per pag)
export const fetchCategories = createAsyncThunk("categories/fetch", async (_, { rejectWithValue }) => {
  try {
    return await categoryApi.getCategories();
;
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || err.message);
  }
});

const initialState = {
  items: [],
  filteredItems: [],
  searchTerm: "",
  selectedCategory: "All",
  status: "idle",
  error: null,
  categories: [],
  categoriesStatus: "idle",
  categoriesError: null,
};

// Search (title, category, series) then category filter
const filterProducts = ({ items, searchTerm, selectedCategory }) => {
  const matched = searchProducts(items, searchTerm);
  return selectedCategory === "All"
    ? matched
    : matched.filter((p) => p.category === selectedCategory);
};

// 
const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
      state.filteredItems = filterProducts(state);
    },
    setCategory: (state, action) => {
      state.selectedCategory = action.payload;
      state.filteredItems = filterProducts(state);
    },
    resetFilters: (state) => {
      state.searchTerm = "";
      state.selectedCategory = "All";
      state.filteredItems = state.items;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
        state.filteredItems = filterProducts(state);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchCategories.pending, (state) => {
        state.categoriesStatus = "loading";
        state.categoriesError = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categoriesStatus = "succeeded";
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.categoriesStatus = "failed";
        state.categoriesError = action.payload;
      });
  },
});

export const { setSearchTerm, setCategory, resetFilters } = productSlice.actions;
export default productSlice.reducer;