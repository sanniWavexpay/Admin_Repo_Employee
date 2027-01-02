import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { updateCoverImages, updateChoices } from './utils/layout';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';

import { asset } from './utils/asset';

// Make asset function available globally
window.asset = asset;

// Layouts
import InternalLayout from './layouts/InternalLayout';
import AuthLayout from './layouts/AuthLayout';
import ExtraLayout from './layouts/ExtraLayout';

// Route Guards
import ProtectedRoute from './components/routes/ProtectedRoute';
import PublicRoute from './components/routes/PublicRoute';

// Auth Pages
import Signin from './pages/auth/Signin';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import ChangePassword from './pages/auth/ChangePassword';
import Onboarding from './pages/auth/Onboarding';
import Onboarding2 from './pages/auth/Onboarding2';

// Extra Pages
import PageNotFound from './pages/extra/PageNotFound';
import ComingSoon from './pages/extra/ComingSoon';
import UnderConstruction from './pages/extra/UnderConstruction';

// App Pages
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Inbox from './pages/Inbox';
import Chat from './pages/Chat';
import ComposeMail from './pages/ComposeMail';
import Explorer from './pages/Explorer';
import ContactUs from './pages/ContactUs';
import Timeline from './pages/Timeline';
import Personalization from './pages/Personalization';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfUse from './pages/TermsOfUse';

// Profile Pages
import MyProfile from './pages/myprofile/MyProfile';
import AccountSettings from './pages/myprofile/AccountSettings';
import MyEarning from './pages/myprofile/MyEarning';
import MySubscription from './pages/myprofile/MySubscription';
import Statement from './pages/myprofile/Statement';
import Payment from './pages/myprofile/Payment';
import SubscriptionPlans from './pages/myprofile/SubscriptionPlans';

// Company Pages
import CompanyCareer from './pages/company/CompanyCareer';
import CompanyContactUs from './pages/company/CompanyContactUs';
import CompanyHelpCenter from './pages/company/CompanyHelpCenter';
import CompanyManagement from './pages/company/CompanyManagement';
import CompanyProfile from './pages/company/CompanyProfile';
import CompanyResources from './pages/company/CompanyResources';
import CompanyUserRoles from './pages/company/CompanyUserRoles';
import CompanyLeaves from './pages/company/CompanyLeaves';
import CompanyLoans from './pages/company/CompanyLoans';
import SuperAdminGuide from './pages/company/SuperAdminGuide';

// Finance Pages
import FinanceDashboard from './pages/finance/FinanceDashboard'
import FinanceBank from './pages/finance/FinanceBank'
import FinanceCrypto from './pages/finance/FinanceCrypto'
import FinanceWallet from './pages/finance/FinanceWallet'
import FinanceRewards from './pages/finance/FinanceRewards';

// Utility & Bill Payment Services Pages
import ServicesOverview from './pages/services/ServicesOverview';
import ServiceManager from './pages/services/ServiceManager';

// Social Pages
import SocialDashboard from './pages/social/SocialDashboard';
import SocialAnalytics from './pages/social/SocialAnalytics';
import SocialScheduler from './pages/social/SocialSchedular';

// Inventory Pages
import InventoryDashboard from './pages/inventory/InventoryDashboard';
import InventoryOrders from './pages/inventory/InventoryOrders';
import InventoryOrderDetails from './pages/inventory/InventoryOrderDetails';
import InventoryStock from './pages/inventory/InventoryStock';

// learning pages 
import LearningDashboard from './pages/learning/LearningDashboard';
import LearningCourses from './pages/learning/LearningCourses';
import LearningInstitutions from './pages/learning/LearningInstitutions';

// networking
import NetworkDashboard from './pages/network/NetworkDashboard';
import NetworkPerformance from './pages/network/NetworkPerformance';
import NetworkSmartHome from './pages/network/NetworkSmartHome';

// project 
import ProjectDashboard from './pages/project/ProjectDashboard';
import ProjectProjects from './pages/project/ProjectProjects';

// Forum Pages
import Forum from './pages/forum/Forum';
import ForumDetails from './pages/forum/ForumDetails';

// profile pages
import ProfileProfessional from './pages/profiles/ProfileProfessional';
import ProfileAnalytical from './pages/profiles/ProfileAnalytical';
import ProfileSocial from './pages/profiles/ProfileSocial';


// Employee Portal Pages
import EmployeeDashboard from './pages/portal/EmployeeDashboard';
import EmployeeAttendance from './pages/portal/EmployeeAttendance';
import EmployeeLeaves from './pages/portal/EmployeeLeaves';
import EmployeeLoans from './pages/portal/EmployeeLoans';
import EmployeeTasks from './pages/portal/EmployeeTasks';
import EmployeePayslips from './pages/portal/EmployeePayslips';
import EmployeeHolidays from './pages/portal/EmployeeHolidays';

const RouteObserver = () => {
    const location = useLocation();

    useEffect(() => {
        updateCoverImages();
        updateChoices();
        // Scroll to top on navigation
        window.scrollTo(0, 0);
        // Run again after a short delay to handle any dynamic content or transitions
        const timer = setTimeout(updateCoverImages, 200);
        const timer2 = setTimeout(updateChoices, 200);
        return () => {
            clearTimeout(timer);
            clearTimeout(timer2);
        };
    }, [location]);

    return null;
};

const App: React.FC = () => {
    return (
        <ThemeProvider>
            <ToastProvider>
            <Router basename={import.meta.env.BASE_URL}>
                <RouteObserver />
                <Routes>
                    {/* Default redirect to signin */}
                    <Route path="/" element={<Navigate to="/auth/signin" replace />} />

                    {/* Public / Guest routes (blocked if already authenticated) */}
                    <Route element={<PublicRoute />}>
                        <Route element={<AuthLayout />}>
                            <Route path="/auth/signin" element={<Signin />} />
                            <Route path="/auth/signup" element={<Signup />} />
                            <Route path="/auth/forgot-password" element={<ForgotPassword />} />
                            <Route path="/auth/change-password" element={<ChangePassword />} />
                            <Route path="/auth/onboarding" element={<Onboarding />} />
                            <Route path="/auth/onboarding2" element={<Onboarding2 />} />
                        </Route>
                    </Route>

                    {/* Extra routes */}
                    <Route element={<ExtraLayout />}>
                        <Route path="/extra/page-not-found" element={<PageNotFound />} />
                        <Route path="/extra/coming-soon" element={<ComingSoon />} />
                        <Route path="/extra/under-construction" element={<UnderConstruction />} />
                    </Route>

                    {/* Protected Enterprise Routes (Strictly blocks unauthenticated users) */}
                    <Route element={<ProtectedRoute />}>
                        <Route element={<InternalLayout />}>
                        {/* Employee Portal Self-Service Routes (Strictly Employee-Only) */}
                        <Route element={<ProtectedRoute allowedRoles={['employee', 'branch_admin']} />}>
                            <Route path="/portal" element={<Navigate to="/portal/dashboard" replace />} />
                            <Route path="/portal/dashboard" element={<EmployeeDashboard />} />
                            <Route path="/portal/profile" element={<ProfileProfessional />} />
                            <Route path="/portal/attendance" element={<EmployeeAttendance />} />
                            <Route path="/portal/leaves" element={<EmployeeLeaves />} />
                            <Route path="/portal/loans" element={<EmployeeLoans />} />
                            <Route path="/portal/tasks" element={<EmployeeTasks />} />
                            <Route path="/portal/payslips" element={<EmployeePayslips />} />
                        </Route>

                        <Route element={<ProtectedRoute allowedRoles={['employee', 'branch_admin', 'super_admin']} />}>
                            <Route path="/portal/holidays" element={<EmployeeHolidays />} />
                        </Route>

                        {/* Admin & Branch Manager Routes (Strictly Super Admin & Branch Admin) */}
                        <Route element={<ProtectedRoute allowedRoles={['super_admin', 'branch_admin']} />}>
                            <Route path="/app/dashboard" element={<Dashboard />} />
                        </Route>
                        <Route element={<ProtectedRoute allowedRoles={['super_admin']} />}>
                            <Route path="/app/admin-guide" element={<SuperAdminGuide />} />
                        </Route>
                        <Route path="/app/calendar" element={<Calendar />} />
                        <Route path="/app/inbox" element={<Inbox />} />
                        <Route path="/app/chat" element={<Chat />} />
                        <Route path="/app/compose-mail" element={<ComposeMail />} />
                        <Route path="/app/explorer" element={<Explorer />} />
                        <Route path="/app/contact-us" element={<ContactUs />} />
                        <Route path="/app/timeline" element={<Timeline />} />
                        <Route path="/app/personalization" element={<Personalization />} />
                        <Route path="/app/privacy-policy" element={<PrivacyPolicy />} />
                        <Route path="/app/terms-of-use" element={<TermsOfUse />} />

                        {/* Profile Pages */}
                        <Route path="/app/my-profile" element={<MyProfile />} />
                        <Route path="/app/account-settings" element={<AccountSettings />} />
                        <Route path="/app/my-earning" element={<MyEarning />} />
                        <Route path="/app/my-subscription" element={<MySubscription />} />
                        <Route path="/app/statement" element={<Statement />} />
                        <Route path="/app/payment" element={<Payment />} />
                        <Route path="/app/subscription-plans" element={<SubscriptionPlans />} />

                        {/* Company & HRMS Pages (Strictly Super Admin & Branch Admin) */}
                        <Route element={<ProtectedRoute allowedRoles={['super_admin', 'branch_admin']} />}>
                            <Route path="/app/company/management" element={<CompanyManagement />} />
                            <Route path="/app/company-management" element={<CompanyManagement />} />
                            <Route path="/app/company/user-roles" element={<CompanyUserRoles />} />
                            <Route path="/app/company-user-roles" element={<CompanyUserRoles />} />
                            <Route path="/app/company/leaves" element={<CompanyLeaves />} />
                            <Route path="/app/company-leaves" element={<CompanyLeaves />} />
                            <Route path="/app/company/loans" element={<CompanyLoans />} />
                            <Route path="/app/company-loans" element={<CompanyLoans />} />
                            <Route path="/app/company/profile" element={<CompanyProfile />} />
                            <Route path="/app/company-profile" element={<CompanyProfile />} />
                            <Route path="/app/finance/dashboard" element={<FinanceDashboard />} />
                            <Route path="/app/finance-dashboard" element={<FinanceDashboard />} />
                            <Route path="/app/project/dashboard" element={<ProjectDashboard />} />
                            <Route path="/app/project-dashboard" element={<ProjectDashboard />} />
                            <Route path="/app/project-projects" element={<ProjectProjects />} />
                        </Route>
                        <Route path="/app/company-career" element={<CompanyCareer />} />
                        <Route path="/app/company-contact-us" element={<CompanyContactUs />} />
                        <Route path="/app/company-help-center" element={<CompanyHelpCenter />} />
                        <Route path="/app/company-resources" element={<CompanyResources />} />

                        {/* Finance & Utility Pages */}
                        <Route path="/app/finance-bank" element={<FinanceBank />} />
                        <Route path="/app/finance-crypto" element={<FinanceCrypto />} />
                        <Route path="/app/finance-wallet" element={<FinanceWallet />} />
                        <Route path="/app/finance-rewards" element={<FinanceRewards />} />

                        {/* Recharge & Utility Services Routes */}
                        <Route path="/app/services" element={<Navigate to="/app/services/overview" replace />} />
                        <Route path="/app/services/overview" element={<ServicesOverview />} />
                        <Route path="/app/services/:serviceId" element={<ServiceManager />} />

                        {/* Inventory Pages */}
                        <Route path="/app/inventory-dashboard" element={<InventoryDashboard />} />
                        <Route path="/app/inventory-orders" element={<InventoryOrders />} />
                        <Route path="/app/inventory-order-details" element={<InventoryOrderDetails />} />
                        <Route path="/app/inventory-stock" element={<InventoryStock />} />

                        {/* Network */}
                        <Route path="/app/network-dashboard" element={<NetworkDashboard />} />
                        <Route path="/app/network-performance" element={<NetworkPerformance />} />
                        <Route path="/app/network-devices" element={<NetworkSmartHome />} />

                        {/* Social */}
                        <Route path="/app/social-dashboard" element={<SocialDashboard />} />
                        <Route path="/app/social-analytics" element={<SocialAnalytics />} />
                        <Route path="/app/social-scheduler" element={<SocialScheduler />} />
                        <Route path="/app/social-schedular" element={<SocialScheduler />} />

                        {/* Learning */}
                        <Route path="/app/learning-dashboard" element={<LearningDashboard />} />
                        <Route path="/app/learning-courses" element={<LearningCourses />} />
                        <Route path="/app/learning-institutions" element={<LearningInstitutions />} />

                        {/* Profiles */}
                        <Route path="/app/profile-professional" element={<ProfileProfessional />} />
                        <Route path="/app/profile-analytical" element={<ProfileAnalytical />} />
                        <Route path="/app/profile-social" element={<ProfileSocial />} />

                        {/* Forum */}
                        <Route path="/app/forum" element={<Forum />} />
                        <Route path="/app/forum-details" element={<ForumDetails />} />
                    </Route>
                </Route>

                    {/* Catch all - redirect to 404 */}
                    <Route path="*" element={<Navigate to="/extra/page-not-found" replace />} />
                </Routes>
            </Router>
            </ToastProvider>
        </ThemeProvider>
    );
};

export default App;
