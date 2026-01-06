import { createHashRouter, RouterProvider } from 'react-router-dom'
import Layout from '../components/Layout'
import HomePage from '../pages/HomePage'
import AboutPage from '../pages/AboutPage'
import ShopPage from '../pages/ShopPage'
import ShopDetailPage from '../pages/ShopDetailPage'
import ProductDetailPage from '../pages/ProductDetailPage'
import OrderPage from '../pages/OrderPage'
import OrdersPage from '../pages/OrdersPage'
import OrderDetailPage from '../pages/OrderDetailPage'
import IdentityNodePage from '../pages/IdentityNodePage'
import ClubPage from '../pages/ClubPage'
import ProfilePage from '../pages/ProfilePage'
import PaymentPage from '../pages/PaymentPage'
import ReceivePage from '../pages/ReceivePage'
import ScanPage from '../pages/ScanPage'
import SearchPage from '../pages/SearchPage'
import PowerRedPacketReceivePage from '../pages/PowerRedPacketReceivePage'
import RewardAccountPage from '../pages/RewardAccountPage'
import WalletAccountPage from '../pages/WalletAccountPage'
import PowerAccountPage from '../pages/PowerAccountPage'
import PowerDetailPage from '../pages/PowerDetailPage'
import RewardDetailPage from '../pages/RewardDetailPage'
import PledgeDetailPage from '../pages/PledgeDetailPage'
import PledgedAccountPage from '../pages/PledgedAccountPage'
import TeamInfoPage from '../pages/TeamInfoPage'

const router = createHashRouter([
  {
    path: "/",
    element: (
      <Layout>
        <HomePage />
      </Layout>
    ),
    handle: {
      showHeader: true,
      showBottomNav: true
    }
  },
  {
    path: "/about",
    element: (
      <Layout>
        <AboutPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/shop",
    element: (
      <Layout>
        <ShopPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: true
    }
  },
  {
    path: "/search",
    element: (
      <Layout>
        <SearchPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/club",
    element: (
      <Layout>
        <ClubPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: true
    }
  },
  {
    path: "/profile",
    element: (
      <Layout>
        <ProfilePage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: true
    }
  },
  {
    path: "/payment",
    element: (
      <Layout>
        <PaymentPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/receive",
    element: (
      <Layout>
        <ReceivePage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/scan",
    element: (
      <Layout>
        <ScanPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/shop/:id",
    element: (
      <Layout>
        <ShopDetailPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/shop/:shopId/product/:productId",
    element: (
      <Layout>
        <ProductDetailPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/shop/:shopId/product/:productId/order",
    element: (
      <Layout>
        <OrderPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/orders",
    element: (
      <Layout>
        <OrdersPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/orders/:orderId",
    element: (
      <Layout>
        <OrderDetailPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/identity/node",
    element: (
      <Layout>
        <IdentityNodePage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/power-red-packet/receive",
    element: (
      <Layout>
        <PowerRedPacketReceivePage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/wallet-account",
    element: (
      <Layout>
        <WalletAccountPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/reward-account",
    element: (
      <Layout>
        <RewardAccountPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/power-account",
    element: (
      <Layout>
        <PowerAccountPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/power-account/detail",
    element: (
      <Layout>
        <PowerDetailPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/reward-account/detail",
    element: (
      <Layout>
        <RewardDetailPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/pledge-account/detail",
    element: (
      <Layout>
        <PledgeDetailPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/pledged-account",
    element: (
      <Layout>
        <PledgedAccountPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  },
  {
    path: "/team-info",
    element: (
      <Layout>
        <TeamInfoPage />
      </Layout>
    ),
    handle: {
      showHeader: false,
      showBottomNav: false
    }
  }
]);

export const AppRouter = () => {
  return <RouterProvider router={router} />
}

