import { Route, Routes } from "react-router-dom";

/* ---------------- Public Pages ---------------- */
import VisitUganda from "./pages/FirstPage.jsx";
import LoginPage from "./RegisterORLogin/LoginPage.jsx";
import RegisterCustomer from "./RegisterORLogin/RegisterPage.jsx";

/* ---------------- Client Pages ---------------- */
import SigningAgent from "./AboutClient/SigningAgent.jsx";
import SigningTPartner from "./AboutClient/SigningPartner.jsx";
import PostingAgentPage from "./AboutClient/BusinessPost.jsx";

/* ---------------- Display Pages ---------------- */
import DisplayOptions from "./AboutClient/Displays/ChooseCategory.jsx";
import DisplayCompany from "./AboutClient/Displays/DisplayCompany.jsx";

/* ---------------- Shared Booking Pages (all 5 services) ----------------
   Folder is "Booking" (capital B), exactly as it appears on disk.
   Adjust a path below only if you moved that file to another folder. */
import ProvidersList from "./pages/Booking/ProvidersList.jsx";
import ProviderItemsList from "./pages/Booking/ProviderItemsList.jsx";
import ItemDetail from "./pages/Booking/ClientView/ItemDetail.jsx";

/* ---------------- Customer Dashboard ---------------- */
import Dashboard from "./components/layout/dashboard/DashboardLayout.jsx";
import DashboardHome from "./components/layout/dashboard/DashboardHome.jsx";

/* ---------------- Business Dashboard ---------------- */
import BusinessDashboard from "./components/layout/dashboard/businessSection/BusinessDashboard.jsx";
import BusinessHome from "./components/layout/dashboard/businessSection/BusinessHome.jsx";
import BusinessDetails from "./components/layout/dashboard/businessSection/BusinessDetails.jsx";
import BusinessItemManagement from "./pages/Booking/BusinessItemManagement.jsx";
import ProviderPostItem from "./pages/Booking/ProviderPostItem.jsx";
import ProviderHub from "./components/layout/dashboard/businessSection/ProviderHub.jsx";

// import ProviderManageItems from "./pages/Booking/ProviderManageItems.jsx"; // enable once this file exists

function App() {
  return (
    <Routes>
      {/* ---------------- Public Routes ---------------- */}
      <Route path="/" element={<VisitUganda />} />
      <Route path="/firstpage" element={<VisitUganda />} />
      <Route path="/RegisterCustomer" element={<RegisterCustomer />} />
      <Route path="/LoginPage" element={<LoginPage />} />

      {/* ---------------- Customer Dashboard ---------------- */}
      <Route path="/customer/dashboard" element={<Dashboard />}>
        <Route index element={<DashboardHome />} />

        {/* Fixed pages first */}
        <Route path="services/categories" element={<DisplayOptions />} />
        <Route path="services/company/:companyName" element={<DisplayCompany />} />

        {/*
          ONE set of routes for ALL 5 services.
          :vertical = car-rentals | accommodation | airport-taxi | attractions | travel-partners
        */}
        <Route path="services/:vertical" element={<ProvidersList />} />
        <Route path="services/:vertical/:companyId" element={<ProviderItemsList />} />
        <Route path="services/:vertical/:companyId/:itemId" element={<ItemDetail />} />
      </Route>

      {/* ---------------- Business Dashboard ---------------- */}
      <Route path="/business/dashboard" element={<BusinessDashboard />}>
        <Route index element={<BusinessHome />} />
        <Route path="createbusiness" element={<BusinessDetails />} />

        {/*
          Provider pages, same :vertical values as the customer side.
          They sit under "services/" so a vertical never collides with fixed pages
          like "wallet" or "settings".
        */}
        <Route path="services/:vertical" element={<BusinessItemManagement />} />
        <Route path="services/:vertical/post" element={<ProviderPostItem />} />
        {/* <Route path="services/:vertical/manage" element={<ProviderManageItems />} /> */}

        {/* <Route path="moreprofile" element={<div>Your Profile Page</div>} />  
        <Route path="viewprofile" element={<div>Your Profile Page</div>} />  
         <Route path="viewprofile" element={<BusinessDetails />} /> */}
        <Route path="viewprofile" element={<ProviderHub />} />
        <Route path="wallet" element={<div>Wallet Page</div>} />
        <Route path="posts" element={<div>Your Posts Page</div>} />
        <Route path="analytics" element={<div>Analytics Page</div>} />
        <Route path="messages" element={<div>Messages Page</div>} />
        <Route path="settings" element={<div>Settings Page</div>} />
      </Route>

      {/* ---------------- Other Client Pages ---------------- */}
      <Route path="/signingAgent" element={<SigningAgent />} />
      <Route path="/signingTPartner" element={<SigningTPartner />} />
      <Route path="/postingAgent" element={<PostingAgentPage />} />

      {/* ---------------- Fallback Route ---------------- */}
      <Route path="*" element={<div>404 - Page Not Found</div>} />
    </Routes>
  );
}

export default App;