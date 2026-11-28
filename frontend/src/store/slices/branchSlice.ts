import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Branch {
  id: string;
  name: string;
  code: string;
  city: string;
  isHeadquarter?: boolean;
}

interface BranchState {
  selectedBranchId: string;
  branches: Branch[];
}

const defaultBranches: Branch[] = [
  { id: 'all', name: '🌐 All Branches (Consolidated)', code: 'ALL', city: 'Global' },
  { id: 'mum_01', name: '🏢 Mumbai Corporate HQ', code: 'MUM-01', city: 'Mumbai', isHeadquarter: true },
  { id: 'blr_01', name: '⚡ Bengaluru Tech Park', code: 'BLR-01', city: 'Bengaluru' },
  { id: 'del_01', name: '🏛️ Delhi Regional Office', code: 'DEL-01', city: 'Delhi' },
  { id: 'pun_01', name: '🚀 Pune Operations Hub', code: 'PUN-01', city: 'Pune' },
];

const storedBranch = localStorage.getItem('worksync_selected_branch') || 'all';

const initialState: BranchState = {
  selectedBranchId: storedBranch,
  branches: defaultBranches,
};

const branchSlice = createSlice({
  name: 'branch',
  initialState,
  reducers: {
    setSelectedBranch: (state, action: PayloadAction<string>) => {
      state.selectedBranchId = action.payload;
      localStorage.setItem('worksync_selected_branch', action.payload);
    },
    setBranches: (state, action: PayloadAction<Branch[]>) => {
      state.branches = action.payload;
    },
    addBranch: (state, action: PayloadAction<Branch>) => {
      state.branches.push(action.payload);
    },
  },
});

export const { setSelectedBranch, setBranches, addBranch } = branchSlice.actions;
export default branchSlice.reducer;

