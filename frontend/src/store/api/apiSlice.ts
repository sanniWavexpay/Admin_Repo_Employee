import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../index';
import { logout } from '../slices/authSlice';

const apiBaseUrl = import.meta.env.VITE_API_URL
  ? `${String(import.meta.env.VITE_API_URL).replace(/\/+$/, '')}/api`
  : '/api';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: apiBaseUrl,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as RootState;
    const token = state.auth.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithAutoLogout: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error && result.error.status === 401) {
    const errData = (result.error as any)?.data;
    const isBiometricFail = Boolean(errData?.faceMismatch || errData?.faceNotRecognized || errData?.biometricRequired);
    if (!isBiometricFail) {
      api.dispatch(logout());
      api.dispatch(apiSlice.util.resetApiState());
    }
  }
  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  refetchOnFocus: true,
  refetchOnReconnect: true,
  baseQuery: baseQueryWithAutoLogout,
  tagTypes: [
    'Employees',
    'Attendance',
    'AttendancePolicy',
    'BiometricDevices',
    'Leaves',
    'Tasks',
    'Teams',
    'Payroll',
    'Loans',
    'Branches',
    'UserProfile',
    'Departments',
    'Holidays',
  ],
  endpoints: (builder) => ({
    // ==================== AUTH ====================
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    forgotPassword: builder.mutation<any, { email: string }>({
      query: (body) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body,
      }),
    }),
    resetPassword: builder.mutation<any, { email: string; otp: string; newPassword: string }>({
      query: (body) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body,
      }),
    }),
    getCurrentUser: builder.query<any, void>({
      query: () => '/auth/me',
      providesTags: ['UserProfile'],
    }),
    updateProfile: builder.mutation({
      query: (data) => ({
        url: '/auth/profile',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['UserProfile', 'Employees'],
    }),
    changePassword: builder.mutation<any, { currentPassword: string; newPassword: string }>({
      query: (body) => ({
        url: '/auth/change-password',
        method: 'PUT',
        body,
      }),
    }),

    // ==================== BRANCHES ====================
    getBranches: builder.query<any, void>({
      query: () => '/branches',
      providesTags: ['Branches'],
    }),
    createBranch: builder.mutation<any, any>({
      query: (data) => ({
        url: '/branches',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Branches'],
    }),
    updateBranchCoordinates: builder.mutation<any, { id: string; latitude: number; longitude: number; radiusMeters?: number }>({
      query: ({ id,...body }) => ({
        url: `/branches/${id}/coordinates`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Branches', 'Attendance'],
    }),

    // ==================== EMPLOYEES ====================
    getEmployees: builder.query<any, { branchId?: string; search?: string; department?: string; role?: string; status?: string } | void>({
      query: (params) => ({
        url: '/employees',
        params: params || undefined,
      }),
      providesTags: ['Employees'],
    }),
    getNextEmployeeCode: builder.query<any, { branchId?: string } | void>({
      query: (params) => ({
        url: '/employees/next-code',
        params: params || undefined,
      }),
    }),
    searchEmployeeDirectory: builder.query<any, { search: string; branchId?: string; excludeSelf?: boolean; limit?: number }>({
      query: ({ search, branchId, excludeSelf, limit = 15 }) => ({
        url: '/employees/directory',
        params: {
          search,
          ...(branchId && branchId !== 'all' ? { branchId } : {}),
          ...(excludeSelf ? { excludeSelf: 'true' } : {}),
          limit,
        },
      }),
      providesTags: ['Employees'],
    }),
    createEmployee: builder.mutation({
      query: (data) => ({
        url: '/employees',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Employees', 'Payroll', 'Attendance', 'Teams', 'Tasks', 'Leaves', 'Loans'],
    }),
    updateEmployee: builder.mutation({
      query: ({ id, data }: { id: string; data: any }) => ({
        url: `/employees/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Employees', 'UserProfile', 'Payroll', 'Attendance', 'Teams', 'Tasks', 'Leaves', 'Loans'],
    }),
    deleteEmployee: builder.mutation({
      query: (id: string) => ({
        url: `/employees/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Employees', 'Payroll', 'Attendance', 'Teams', 'Tasks', 'Leaves', 'Loans'],
    }),
    enrollEmployeeFace: builder.mutation<any, { id: string; faceDescriptor?: number[]; faceImageUrl?: string; reset?: boolean }>({
      query: ({ id, ...body }) => ({
        url: `/employees/${id}/enroll-face`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Employees', 'UserProfile'],
    }),
    resetEmployeePassword: builder.mutation<any, { id: string; newPassword: string }>({
      query: ({ id, newPassword }) => ({
        url: `/employees/${id}/password`,
        method: 'PATCH',
        body: { newPassword },
      }),
    }),
    toggleEmployeeFaceLock: builder.mutation<any, { id: string; blocked: boolean }>({
      query: ({ id, blocked }) => ({
        url: `/employees/${id}/face-lock`,
        method: 'PATCH',
        body: { blocked },
      }),
      invalidatesTags: ['Employees', 'UserProfile'],
    }),

    // ==================== ATTENDANCE ====================
    getAttendancePolicy: builder.query<any, void>({
      query: () => '/attendance/policy',
      providesTags: ['AttendancePolicy'],
    }),
    updateAttendancePolicy: builder.mutation<any, any>({
      query: (body) => ({
        url: '/attendance/policy',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['AttendancePolicy', 'Attendance', 'Leaves', 'Loans', 'Payroll'],
    }),
    getPunchLogs: builder.query<any, { branchId?: string; employeeCode?: string; status?: string; deviceType?: string; date?: string; regStatus?: string; search?: string } | void>({
      query: (params) => ({
        url: '/attendance',
        params: params || undefined,
      }),
      providesTags: ['Attendance'],
    }),
    getAttendanceSummary: builder.query<any, { month?: string; employeeCode?: string } | void>({
      query: (params) => ({
        url: '/attendance/summary',
        params: params || undefined,
      }),
      providesTags: ['Attendance'],
    }),
    punchToggle: builder.mutation<any, { action?: string; deviceType?: string; note?: string; forceEarlyExit?: boolean; latitude?: number; longitude?: number; faceDescriptor?: number[]; faceSnapshotBase64?: string; fingerprintVerified?: boolean } | void>({
      query: (body) => ({
        url: '/attendance/punch',
        method: 'POST',
        body: body || {},
      }),
      invalidatesTags: ['Attendance'],
    }),
    forcePunchOutAll: builder.mutation<any, { branchId?: string } | void>({
      query: (body) => ({
        url: '/attendance/force-punch-out-all',
        method: 'POST',
        body: body || {},
      }),
      invalidatesTags: ['Attendance'],
    }),
    getTodayStatus: builder.query<any, void>({
      query: () => '/attendance/today',
      providesTags: ['Attendance'],
    }),
    submitRegularization: builder.mutation<any, { id?: string; date?: string; requestType: string; requestedFirstIn?: string; requestedLastOut?: string; reason: string }>({
      query: ({ id,...body }) => ({
        url: id ? `/attendance/${id}/regularize` : '/attendance/regularize',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attendance'],
    }),
    reviewRegularization: builder.mutation<any, { id: string; decision: 'Approved' | 'Rejected'; adjustedFirstIn?: string; adjustedLastOut?: string; overrideStatus?: string; reviewRemarks?: string }>({
      query: ({ id,...body }) => ({
        url: `/attendance/${id}/regularize-review`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Attendance', 'Payroll'],
    }),
    getBiometricDevices: builder.query<any, { branchId?: string } | void>({
      query: (params) => ({
        url: '/attendance/devices',
        params: params || undefined,
      }),
      providesTags: ['BiometricDevices'],
    }),
    createBiometricDevice: builder.mutation<any, { deviceSN: string; gateName: string; deviceModel?: string; connectionMode?: string; lanIp?: string; branchId: string; branchName: string }>({
      query: (body) => ({
        url: '/attendance/devices',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['BiometricDevices'],
    }),
    updateBiometricDevice: builder.mutation<any, { id: string; deviceSN?: string; gateName?: string; deviceModel?: string; connectionMode?: string; lanIp?: string; branchId?: string; branchName?: string; status?: string; regenerateKey?: boolean }>({
      query: ({ id,...body }) => ({
        url: `/attendance/devices/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['BiometricDevices'],
    }),
    deleteBiometricDevice: builder.mutation<any, string>({
      query: (id) => ({
        url: `/attendance/devices/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['BiometricDevices'],
    }),

    // ==================== LEAVES ====================
    getLeaves: builder.query<any, { status?: string; leaveType?: string } | void>({
      query: (params) => ({
        url: '/leaves',
        params: params || undefined,
      }),
      providesTags: ['Leaves'],
    }),
    applyLeave: builder.mutation<any, { leaveType: string; startDate: string; endDate: string; days: number; reason: string; handoverCode?: string; employeeName?: string; employeeCode?: string; department?: string; branchId?: string; branchName?: string }>({
      query: (body) => ({
        url: '/leaves',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Leaves'],
    }),
    updateLeaveStatus: builder.mutation<any, { id: string; status: 'Approved' | 'Rejected'; reviewRemarks?: string }>({
      query: ({ id, status, reviewRemarks }) => ({
        url: `/leaves/${id}/status`,
        method: 'PUT',
        body: { status, reviewRemarks },
      }),
      invalidatesTags: ['Leaves', 'Employees', 'Attendance', 'Payroll'],
    }),
    respondHandover: builder.mutation<any, { id: string; decision: 'Accepted' | 'Declined' }>({
      query: ({ id, decision }) => ({
        url: `/leaves/${id}/handover`,
        method: 'PUT',
        body: { decision },
      }),
      invalidatesTags: ['Leaves', 'Tasks'],
    }),
    getLeaveBalance: builder.query<any, { employeeCode?: string } | void>({
      query: (params) => ({
        url: '/leaves/balance',
        params: params || undefined,
      }),
      providesTags: ['Leaves'],
    }),
    syncLeaveQuotas: builder.mutation<any, void>({
      query: () => ({
        url: '/leaves/sync-quotas',
        method: 'POST',
      }),
      invalidatesTags: ['Leaves', 'Employees', 'UserProfile'],
    }),

    // ==================== LOANS & ADVANCES ====================
    getLoans: builder.query<any, { status?: string } | void>({
      query: (params) => ({
        url: '/loans',
        params: params || undefined,
      }),
      providesTags: ['Loans'],
    }),
    applyLoan: builder.mutation<any, { loanType: string; principalAmount: number; tenureMonths: number; notes?: string; name?: string; employeeName?: string; employeeCode?: string; department?: string; branchId?: string; branchName?: string; status?: string }>({
      query: (body) => ({
        url: '/loans',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Loans'],
    }),
    updateLoanStatus: builder.mutation<
      any,
      {
        id: string;
        status?: 'Active' | 'Rejected' | 'Settled';
        autoPayrollDeduct?: boolean;
        disbursementMode?: string;
        utrNumber?: string;
        disbursementNote?: string;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/loans/${id}/status`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Loans', 'Payroll'],
    }),

    // ==================== PAYROLL ====================
    getPayrollLedger: builder.query<any, { cycleMonth?: string; paymentStatus?: string } | void>({
      query: (params) => ({
        url: '/payroll',
        params: params || undefined,
      }),
      providesTags: ['Payroll'],
    }),
    getBankPayoutSheet: builder.query<any, { cycleMonth?: string; branchId?: string } | void>({
      query: (params) => ({
        url: '/payroll/bank-payout-sheet',
        params: params || undefined,
      }),
      providesTags: ['Payroll'],
    }),
    disbursePayrollBatch: builder.mutation<
      any,
      { cycleMonth?: string; branchId?: string; paymentMode?: 'BANK_SHEET' | 'PAYOUT_GATEWAY'; utrNumber?: string; forceEarlyDisburse?: boolean } | void
    >({
      query: (body) => ({
        url: '/payroll/disburse',
        method: 'POST',
        body: body || {},
      }),
      invalidatesTags: ['Payroll', 'Leaves', 'Loans'],
    }),
    recalculatePayrollCycle: builder.mutation<any, { cycleMonth?: string; branchId?: string } | void>({
      query: (body) => ({
        url: '/payroll/recalculate',
        method: 'POST',
        body: body || {},
      }),
      invalidatesTags: ['Payroll'],
    }),
    adjustPayrollRecord: builder.mutation<
      any,
      {
        id: string;
        paymentStatus?: 'Processing' | 'On Hold';
        manualLopOverride?: number | null;
        manualBonus?: number;
        manualDeduction?: number;
        adjustmentReason?: string;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/payroll/${id}/adjust`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Payroll'],
    }),
    getMyPayslips: builder.query<any, void>({
      query: () => '/payroll/my-payslips',
      providesTags: ['Payroll'],
    }),

    // ==================== TEAMS ====================
    getTeams: builder.query<any, { branchId?: string } | void>({
      query: (params) => ({
        url: '/teams',
        params: params || undefined,
      }),
      providesTags: ['Teams'],
    }),
    createTeam: builder.mutation<any, { name: string; description?: string; branchId?: string; branchName?: string; department?: string; teamLeadCode: string; memberCodes?: string[] }>({
      query: (body) => ({
        url: '/teams',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Teams', 'Tasks'],
    }),
    updateTeam: builder.mutation<any, { id: string; name?: string; description?: string; department?: string; branchId?: string; teamLeadCode?: string; memberCodes?: string[] }>({
      query: ({ id, ...body }) => ({
        url: `/teams/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Teams', 'Tasks'],
    }),
    deleteTeam: builder.mutation<any, string>({
      query: (id) => ({
        url: `/teams/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Teams', 'Tasks'],
    }),

    // ==================== TASKS ====================
    getTasks: builder.query<any, { status?: string; branchId?: string } | void>({
      query: (params) => ({
        url: '/tasks',
        params: params || undefined,
      }),
      providesTags: ['Tasks'],
    }),
    updateTaskStatus: builder.mutation<any, { id: string; status?: string; updateMessage?: string }>({
      query: ({ id, status, updateMessage }) => ({
        url: `/tasks/${id}/status`,
        method: 'PUT',
        body: { status, updateMessage },
      }),
      invalidatesTags: ['Tasks'],
    }),
    createTask: builder.mutation<any, { title: string; project?: string; priority?: string; deadline?: string; notes?: string; department?: string; assignedTo?: string; employeeCode?: string; branchId?: string; teamId?: string; parentTaskId?: string }>({
      query: (body) => ({
        url: '/tasks',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Tasks'],
    }),
    addTaskUpdate: builder.mutation<any, { id: string; message: string }>({
      query: ({ id, message }) => ({
        url: `/tasks/${id}/updates`,
        method: 'POST',
        body: { message },
      }),
      invalidatesTags: ['Tasks'],
    }),
    deleteTask: builder.mutation<any, string>({
      query: (id) => ({
        url: `/tasks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Tasks'],
    }),

    // ==================== DEPARTMENTS ====================
    getDepartments: builder.query<any, void>({
      query: () => '/departments',
      providesTags: ['Departments'],
    }),
    createDepartment: builder.mutation<any, { name: string; code?: string; description?: string }>({
      query: (body) => ({
        url: '/departments',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Departments'],
    }),
    updateDepartment: builder.mutation<any, { id: string; name?: string; code?: string; description?: string }>({
      query: ({ id, ...body }) => ({
        url: `/departments/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Departments', 'Employees', 'Teams', 'Tasks'],
    }),
    deleteDepartment: builder.mutation<any, string>({
      query: (id) => ({
        url: `/departments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Departments', 'Employees', 'Teams', 'Tasks'],
    }),

    // ==================== HOLIDAYS ====================
    getHolidays: builder.query<any, { type?: string; branchId?: string; onlyConfirmed?: string; includeAll?: string } | void>({
      query: (params) => ({
        url: '/holidays',
        params: params || undefined,
      }),
      providesTags: ['Holidays'],
    }),
    createHoliday: builder.mutation<any, { name: string; isoDate: string; type?: string; branchId?: string; approvalStatus?: string }>({
      query: (body) => ({
        url: '/holidays',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Holidays', 'Attendance', 'Payroll'],
    }),
    updateHoliday: builder.mutation<any, { id: string; name?: string; isoDate?: string; type?: string; branchId?: string }>({
      query: ({ id, ...body }) => ({
        url: `/holidays/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Holidays', 'Attendance', 'Payroll'],
    }),
    confirmHoliday: builder.mutation<any, { id: string; decision: 'Confirmed' | 'Cancelled' }>({
      query: ({ id, decision }) => ({
        url: `/holidays/${id}/confirm`,
        method: 'PATCH',
        body: { decision },
      }),
      invalidatesTags: ['Holidays', 'Attendance', 'Payroll'],
    }),
    deleteHoliday: builder.mutation<any, string>({
      query: (id) => ({
        url: `/holidays/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Holidays', 'Attendance', 'Payroll'],
    }),
  }),
});

export const {
  // Auth
  useLoginMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetCurrentUserQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,

  // Branches
  useGetBranchesQuery,
  useCreateBranchMutation,
  useUpdateBranchCoordinatesMutation,

  // Employees
  useGetEmployeesQuery,
  useLazyGetNextEmployeeCodeQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
  useEnrollEmployeeFaceMutation,
  useToggleEmployeeFaceLockMutation,
  useResetEmployeePasswordMutation,

  // Attendance
  useGetAttendancePolicyQuery,
  useUpdateAttendancePolicyMutation,
  useGetPunchLogsQuery,
  useGetAttendanceSummaryQuery,
  usePunchToggleMutation,
  useGetTodayStatusQuery,
  useSubmitRegularizationMutation,
  useReviewRegularizationMutation,
  useForcePunchOutAllMutation,
  useGetBiometricDevicesQuery,
  useCreateBiometricDeviceMutation,
  useUpdateBiometricDeviceMutation,
  useDeleteBiometricDeviceMutation,

  // Leaves
  useGetLeavesQuery,
  useApplyLeaveMutation,
  useUpdateLeaveStatusMutation,
  useRespondHandoverMutation,
  useGetLeaveBalanceQuery,
  useSyncLeaveQuotasMutation,
  useLazySearchEmployeeDirectoryQuery,

  // Loans
  useGetLoansQuery,
  useApplyLoanMutation,
  useUpdateLoanStatusMutation,

  // Payroll
  useGetPayrollLedgerQuery,
  useGetBankPayoutSheetQuery,
  useLazyGetBankPayoutSheetQuery,
  useDisbursePayrollBatchMutation,
  useRecalculatePayrollCycleMutation,
  useAdjustPayrollRecordMutation,
  useGetMyPayslipsQuery,

  // Teams
  useGetTeamsQuery,
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useDeleteTeamMutation,

  // Tasks
  useGetTasksQuery,
  useUpdateTaskStatusMutation,
  useCreateTaskMutation,
  useAddTaskUpdateMutation,
  useDeleteTaskMutation,

  // Departments
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,

  // Holidays
  useGetHolidaysQuery,
  useCreateHolidayMutation,
  useUpdateHolidayMutation,
  useConfirmHolidayMutation,
  useDeleteHolidayMutation,
} = apiSlice;
