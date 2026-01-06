import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { colors } from '../theme/colors';

const PledgeDetailPage = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(177deg, #D8F8FD -2%, #F5F6F8 27%);',
        pb: '50px'
      }}
    >
      {/* 顶部标题栏 */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          py: '10px',
          px: '15px'
        }}
      >
        {/* 返回按钮 */}
        <Box
          onClick={() => navigate(-1)}
          sx={{
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '24px',
            height: '24px'
          }}
        >
          <svg width="9" height="18" viewBox="0 0 9 18" fill="none">
            <path
              d="M8.01064 0C7.8111 0 7.61057 0.082455 7.4459 0.251377L0.685813 7.18944C0.24988 7.63682 0 8.27379 0 8.93724C0 9.60791 0.254815 10.2539 0.698973 10.7099L7.5571 17.7485C7.92806 18.1293 8.48178 18.0711 8.79384 17.6187C9.1059 17.1663 9.05836 16.491 8.6874 16.1104L1.82944 9.07186C1.77499 9.01588 1.75558 8.96573 1.75558 8.93724C1.75558 8.90755 1.77828 8.86662 1.81628 8.8275L8.57636 1.88964C8.94732 1.50907 8.99486 0.833779 8.6828 0.38138C8.50908 0.129801 8.26068 -2.0062e-10 8.01064 0Z"
              fill="#1D1605"
            />
          </svg>
        </Box>

        {/* 标题 */}
        <Typography
          sx={{
            fontSize: '17px',
            fontWeight: 500,
            color: '#1D1605',
            textAlign: 'center'
          }}
        >
          质押详情
        </Typography>
        <Box />
      </Box>

      {/* 内容区域 - 待完善 */}
      <Box sx={{ px: '15px', pt: '20px' }}>
        {/* 后续将在这里添加详情内容 */}
      </Box>
    </Box>
  );
};

export default PledgeDetailPage;

