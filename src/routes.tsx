import { createBrowserRouter } from 'react-router';
import { Approvals } from './features/admin/Approvals';
import { DisputeDetail } from './features/admin/DisputeDetail';
import { AdminDisputes } from './features/admin/Disputes';
import { AdminListings } from './features/admin/Listings';
import { AdminSummary } from './features/admin/Summary';
import { Language } from './features/auth/Language';
import { Login } from './features/auth/Login';
import { Otp } from './features/auth/Otp';
import { Role } from './features/auth/Role';
import { Signup } from './features/auth/Signup';
import { Waiting } from './features/auth/Waiting';
import { DriverEarnings } from './features/driver/Earnings';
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
import { About } from './features/public/About';
import { BuyScrap } from './features/public/BuyScrap';
import { Careers } from './features/public/Careers';
import { Contact } from './features/public/Contact';
import { DriveWithUs } from './features/public/DriveWithUs';
import { Help } from './features/public/Help';
import { Home as PublicHome } from './features/public/Home';
import { HowItWorks } from './features/public/HowItWorks';
import { JobDetail as PublicJobDetail } from './features/public/JobDetail';
import { Privacy, RefundPolicy, Terms } from './features/public/Legal';
import { Pricing } from './features/public/Pricing';
import { ScrapTypes } from './features/public/ScrapTypes';
import { SellScrap } from './features/public/SellScrap';
import { RecyclerHome } from './features/recycler/Home';
import { ListingDetail } from './features/recycler/ListingDetail';
import { MakeOffer } from './features/recycler/MakeOffer';
import { RecyclerOrderDetail } from './features/recycler/OrderDetail';
import { RecyclerOrders } from './features/recycler/Orders';
import { PayDeposit } from './features/recycler/PayDeposit';
import { WeighCheck } from './features/recycler/WeighCheck';
import { AppShell, AuthShell, PublicShell, RouteGuard } from './features/shared/layout/shells';
import { Notifications } from './features/shared/notifications/Notifications';
import { Profile } from './features/shared/profile/Profile';

export const router = createBrowserRouter([
  {
    element: <PublicShell />,
    children: [
      { path: '/', element: <PublicHome /> },
      { path: '/sell-scrap', element: <SellScrap /> },
      { path: '/buy-scrap', element: <BuyScrap /> },
      { path: '/drive-with-us', element: <DriveWithUs /> },
      { path: '/how-it-works', element: <HowItWorks /> },
      { path: '/pricing', element: <Pricing /> },
      { path: '/scrap-types', element: <ScrapTypes /> },
      { path: '/about', element: <About /> },
      { path: '/careers', element: <Careers /> },
      { path: '/careers/:jobId', element: <PublicJobDetail /> },
      { path: '/contact', element: <Contact /> },
      { path: '/help', element: <Help /> },
      { path: '/terms', element: <Terms /> },
      { path: '/privacy', element: <Privacy /> },
      { path: '/refund-policy', element: <RefundPolicy /> },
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
      { path: '/recycler/orders/:orderId/check', element: <WeighCheck /> },
      { path: '/driver', element: <DriverJobs /> },
      { path: '/driver/jobs/:orderId', element: <JobDetail /> },
      { path: '/driver/trip', element: <DriverTrip /> },
      { path: '/driver/earnings', element: <DriverEarnings /> },
      { path: '/admin/approvals', element: <Approvals /> },
      { path: '/admin/listings', element: <AdminListings /> },
      { path: '/admin/disputes', element: <AdminDisputes /> },
      { path: '/admin/disputes/:orderId', element: <DisputeDetail /> },
      { path: '/admin/summary', element: <AdminSummary /> },
      { path: '/profile', element: <Profile /> },
      { path: '/notifications', element: <Notifications /> },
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
