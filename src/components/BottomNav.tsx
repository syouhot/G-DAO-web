import { Box } from '@mui/material'
import { useNavigate, useLocation } from 'react-router-dom'
import { colors } from '../theme/colors'
import homeIcon from '../assets/images/home/home.svg'
import activeHomeIcon from '../assets/images/home/activeHome.svg'
import shopIcon from '../assets/images/home/shop.svg'
import activeShopIcon from '../assets/images/home/activeShop.svg'
import clubIcon from '../assets/images/home/club.svg'
import activeClubIcon from '../assets/images/home/activeClub.svg'
import profileIcon from '../assets/images/home/profile.svg'
import activeProfileIcon from '../assets/images/home/activeProfile.svg'

interface NavItem {
  label: string
  icon: (active: boolean) => React.ReactNode
  path: string
}


const BottomNav = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const navItems: NavItem[] = [
    {
      label: '首页',
      icon: (active) => (
        <img
          src={active ? activeHomeIcon : homeIcon}
          alt="首页"
          style={{ width: '26px', height: '26px' }}
        />
      ),
      path: '/',
    },
    {
      label: '商城',
      icon: (active) => (
        <img
          src={active ? activeShopIcon : shopIcon}
          alt="商城"
          style={{ width: '26px', height: '26px' }}
        />
      ),
      path: '/shop',
    },
    {
      label: '俱乐部',
      icon: (active) => (
        <img
          src={active ? activeClubIcon : clubIcon}
          alt="俱乐部"
          style={{ width: '26px', height: '26px' }}
        />
      ),
      path: '/club',
    },
    {
      label: '我的',
      icon: (active) => (
        <img
          src={active ? activeProfileIcon : profileIcon}
          alt="我的"
          style={{ width: '26px', height: '26px' }}
        />
      ),
      path: '/profile',
    },
  ]

  return (
    <Box
      sx={{
        bgcolor: colors.white,
        borderRadius: '10px 10px 0 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        flexShrink: 0,
        mb: '15px',
      }}
    >
      {navItems.map((item) => {
        const isActive = location.pathname === item.path
        return (
          <Box
            key={item.path}
            onClick={() => navigate(item.path)}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
              flex: 1,
              py: '4px',
            }}
          >
            <Box
              sx={{
                width: '26px',
                height: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {item.icon(isActive)}
            </Box>
            <Box
              component="span"
              sx={{
                fontSize: '12px',
                color: isActive ? colors.black : colors.navText,
                fontWeight: isActive ? 'bold' : 'normal',
              }}
            >
              {item.label}
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

export default BottomNav

