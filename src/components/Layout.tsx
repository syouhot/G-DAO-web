import { ReactNode, useRef, useEffect } from "react";
import { Box } from "@mui/material";
import { useLocation, useMatches } from "react-router-dom";
import BottomNav from "./BottomNav";
import Header from "./Header";

interface LayoutProps {
  children: ReactNode;
}

interface RouteHandle {
  showHeader?: boolean;
  showBottomNav?: boolean;
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const matches = useMatches();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // 获取当前路由的配置
  const currentMatch = matches.find(
    (match) => match.pathname === location.pathname
  );
  const routeHandle = (currentMatch?.handle as RouteHandle) || {};

  // 默认显示 header 和 BottomNav
  const showHeader = routeHandle.showHeader !== false;
  const showBottomNav = routeHandle.showBottomNav !== false;

  // 当路由变化时，滚动到顶部
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        // background: "linear-gradient(177deg, #D8F8FD -2%, #F5F6F8 27%);"
      }}
    >
      {showHeader && <Header />}
      <Box
        ref={scrollContainerRef}
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
          overflowX: "hidden"
        }}
      >
        {children}
      </Box>
      {showBottomNav && <BottomNav />}
    </Box>
  );
};

export default Layout;
