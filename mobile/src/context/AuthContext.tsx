import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  apiRequest,
  loadSession,
  saveSession,
  clearSession,
  loadBiometricLink,
  clearBiometricLink,
  setUnauthorizedHandler,
} from '../api/client';

export interface MobileUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: 'super_admin' | 'branch_admin' | 'employee';
  employeeCode: string;
  branchId: string;
  branchName: string;
  designation?: string;
  department?: string;
  workMode?: string;
  salary?: number;
  avatar?: string;
}

interface AuthContextValue {
  user: MobileUser | null;
  token: string | null;
  isRestoring: boolean;
  selectedBranchId: string;
  setSelectedBranchId: (id: string) => void;
  login: (email: string, password: string, expectedRole?: string) => Promise<void>;
  loginWithFace: (faceSnapshotBase64: string, email?: string) => Promise<void>;
  loginWithFingerprint: () => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children?: React.ReactNode }) => {
  const [user, setUser] = useState<MobileUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [selectedBranchId, setSelectedBranchId] = useState('all');

  const logout = useCallback(async () => {
    await Promise.all([clearSession(), clearBiometricLink()]);
    setUser(null);
    setToken(null);
    setSelectedBranchId('all');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setToken(null);
    });
    (async () => {
      const sess = await loadSession();
      if (sess.token && sess.user) {
        setToken(sess.token);
        setUser(sess.user);
        setSelectedBranchId(
          sess.user.role === 'super_admin' ? 'all' : sess.user.branchId || 'all'
        );
      }
      setIsRestoring(false);
    })();
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (email: string, password: string, expectedRole?: string) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: email.trim(), password, expectedRole },
      token: null,
    });
    const nextToken = res.token;
    const u = res.user || res.data;
    if (!nextToken || !u) {
      throw new Error('Invalid login response from server');
    }
    if (expectedRole && u.role !== expectedRole) {
      const roleLabels: Record<string, string> = {
        super_admin: 'Super Admin',
        branch_admin: 'Branch Admin',
        employee: 'Employee',
      };
      const actualLabel = roleLabels[u.role] || u.role;
      throw new Error(
        `Please select the "${actualLabel}" tab for this email ID!`
      );
    }
    const normalized: MobileUser = {
      id: u.id || u._id,
      _id: u._id || u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      employeeCode: u.employeeCode,
      branchId: u.branchId,
      branchName: u.branchName,
      designation: u.designation,
      department: u.department,
      workMode: u.workMode,
      salary: u.salary,
      avatar: u.avatar,
    };
    await saveSession(nextToken, normalized);
    setToken(nextToken);
    setUser(normalized);
    setSelectedBranchId(normalized.role === 'super_admin' ? 'all' : normalized.branchId || 'all');
  }, []);

  const loginWithFace = useCallback(async (faceSnapshotBase64: string, email?: string) => {
    const res = await apiRequest('/auth/face-login', {
      method: 'POST',
      body: { faceSnapshotBase64, email: email?.trim() || undefined },
      token: null,
    });
    const nextToken = res.token;
    const u = res.user || res.data;
    if (!nextToken || !u) {
      throw new Error('Face not recognized! You are new or Face ID is not enrolled yet.');
    }
    const normalized: MobileUser = {
      id: u.id || u._id,
      _id: u._id || u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      employeeCode: u.employeeCode,
      branchId: u.branchId,
      branchName: u.branchName,
      designation: u.designation,
      department: u.department,
      workMode: u.workMode,
      salary: u.salary,
      avatar: u.avatar,
    };
    await saveSession(nextToken, normalized);
    setToken(nextToken);
    setUser(normalized);
    setSelectedBranchId(normalized.role === 'super_admin' ? 'all' : normalized.branchId || 'all');
  }, []);

  const loginWithFingerprint = useCallback(async () => {
    const linked = await loadBiometricLink();
    if (!linked.token || !linked.user) {
      throw new Error(
        'No existing account linked to Fingerprint on this device! You are new — please Sign In with Email & Password first or contact Admin.'
      );
    }
    const meRes = await apiRequest('/auth/me', { token: linked.token }).catch(() => null);
    const u = meRes?.data || meRes?.user;
    if (!u || u.status === 'Inactive') {
      await clearBiometricLink();
      throw new Error(
        'Account not found or deactivated in database. Please Sign In with Email & Password or contact Admin.'
      );
    }
    const normalized: MobileUser = {
      id: u.id || u._id,
      _id: u._id || u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      employeeCode: u.employeeCode,
      branchId: u.branchId,
      branchName: u.branchName,
      designation: u.designation,
      department: u.department,
      workMode: u.workMode,
      salary: u.salary,
      avatar: u.avatar,
    };
    await saveSession(linked.token, normalized);
    setToken(linked.token);
    setUser(normalized);
    setSelectedBranchId(normalized.role === 'super_admin' ? 'all' : normalized.branchId || 'all');
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const res = await apiRequest('/auth/me');
      const u = res.user || res.data;
      if (u) {
        const nextUser: MobileUser = {
          ...(user as MobileUser),
          ...u,
          id: u._id || u.id || user?.id || '',
        };
        await saveSession(token, nextUser);
        setUser(nextUser);
      }
    } catch {}
  }, [token, user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isRestoring,
        selectedBranchId,
        setSelectedBranchId,
        login,
        loginWithFace,
        loginWithFingerprint,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

