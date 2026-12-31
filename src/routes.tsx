import { createBrowserRouter } from 'react-router';
import { AdminListings } from './features/admin/Listings';
import { Approvals } from './features/admin/Approvals';
import { Language } from './features/auth/Language';
import { Login } from './features/auth/Login';
import { Otp } from './features/auth/Otp';
import { Role } from './features/auth/Role';
import { Signup } from './features/auth/Signup';
import { Waiting } from './features/auth/Waiting';
import { JobDetail } from './features/driver/JobDetail';
import { DriverJobs } from './features/driver/Jobs';
import { DriverTrip } from './features/driver/Trip';
import { ChangeListing } from './features/factory/ChangeListing';
import { FactoryHome } from './features/factory/Home';
import { Offers } from './features/factory/Offers';
import { FactoryOrders } from './features/factory/Orders';
import { PostDetails } from './features/factory/PostDetails';
import { PostPhotos } from './features/factory/PostPhotos';
import { PostPickup } from './features/factory/PostPickup';
import { TrackOrder } from './features/factory/TrackOrder';
import { Home as PublicHome } from './features/public/Home';
import { RecyclerHome } from './features/recycler/Home';
import { ListingDetail } from './features/recycler/ListingDetail';
import { MakeOffer } from './features/recycler/MakeOffer';
import { RecyclerOrderDetail } from './features/recycler/OrderDetail';
import { RecyclerOrders } from './features/recycler/Orders';
import { PayDeposit } from './features/recycler/PayDeposit';
import { AppShell, AuthShell, PlaceholderHome, PublicShell, RouteGuard } from './features/shared/layout/shells';
import { Profile } from './features/shared/profile/Profile';

export const router = createBrowserRouter([
  {
    element: <PublicShell />,
    children: [
      { path: '/', element: <PublicHome /> },
      { path: '/sell-scrap', element: <PublicHome /> },
      { path: '/buy-scrap', element: <PublicHome /> },
      { path: '/drive-with-us', element: <PublicHome /> },
      { path: '/how-it-works', element: <PublicHome /> },
      { path: '/pricing', element: <PublicHome /> },
      { path: '/scrap-types', element: <PublicHome /> },
      { path: '/about', element: <PublicHome /> },
      { path: '/careers', element: <PublicHome /> },
      { path: '/careers/:jobId', element: <PublicHome /> },
      { path: '/contact', element: <PublicHome /> },
      { path: '/help', element: <PublicHome /> },
      { path: '/terms', element: <PublicHome /> },
      { path: '/privacy', element: <PublicHome /> },
      { path: '/refund-policy', element: <PublicHome /> },
    ],
  },
  {
    element: <AuthShell />,
    children: [
      { path: '/start', element: <Language /> },
      { path: '/login', element: <Login /> },
      { path: '/login/otp', element: <Otp /> },
      { path: '/role', element: <Role /> },
      { path: '/signup/factory', element: <Signup role="factory" /> },
      { path: '/signup/recycler', element: <Signup role="recycler" /> },
      { path: '/signup/driver', element: <Signup role="driver" /> },
      { path: '/waiting', element: <Waiting /> },
    ],
  },
  {
    element: <AppShell title="Home" />,
    children: [
      { path: '/factory', element: <FactoryHome /> },
      { path: '/factory/sell/photos', element: <PostPhotos /> },
      { path: '/factory/sell/details', element: <PostDetails /> },
      { path: '/factory/sell/pickup', element: <PostPickup /> },
      { path: '/factory/offers/:listingId', element: <Offers /> },
      { path: '/factory/offers/:listingId/edit', element: <ChangeListing /> },
      { path: '/factory/orders', element: <FactoryOrders /> },
      { path: '/factory/orders/:orderId', element: <TrackOrder /> },
      { path: '/recycler', element: <RecyclerHome /> },
      { path: '/recycler/listing/:listingId', element: <ListingDetail /> },
      { path: '/recycler/listing/:listingId/offer', element: <MakeOffer /> },
      { path: '/recycler/orders', element: <RecyclerOrders /> },
      { path: '/recycler/orders/:orderId', element: <RecyclerOrderDetail /> },
      { path: '/recycler/orders/:orderId/pay', element: <PayDeposit /> },
      { path: '/recycler/orders/:orderId/check', element: <PlaceholderHome title="Weigh and check" /> },
      { path: '/driver', element: <DriverJobs /> },
      { path: '/driver/jobs/:orderId', element: <JobDetail /> },
      { path: '/driver/trip', element: <DriverTrip /> },
      { path: '/driver/earnings', element: <PlaceholderHome title="Driver Earnings" /> },
      { path: '/admin/approvals', element: <Approvals /> },
      { path: '/admin/listings', element: <AdminListings /> },
      { path: '/admin/disputes', element: <PlaceholderHome title="Admin Disputes" /> },
      { path: '/admin/summary', element: <PlaceholderHome title="Admin Summary" /> },
      { path: '/profile', element: <Profile /> },
      { path: '/notifications', element: <PlaceholderHome title="Notifications" /> },
    ],
  },
  {
    path: '*',
    element: (
      <RouteGuard>
        <PublicHome />
      </RouteGuard>
    ),
  },
]);
