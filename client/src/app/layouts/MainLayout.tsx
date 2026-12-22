import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import AutoAwesomeMotionIcon from '@mui/icons-material/AutoAwesomeMotion';
import GavelOutlinedIcon from '@mui/icons-material/GavelOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import TranslateOutlinedIcon from '@mui/icons-material/TranslateOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useMemo, useState } from 'react';
import { Link as RouterLink, Outlet, useNavigate } from 'react-router-dom';

import { useThemeMode } from '@app/providers/ThemeProvider';
import { useToast } from '@app/providers/ToastProvider';
import { ROUTE_PATHS } from '@app/routes/routePaths';

import { useAuth } from '@features/auth/hooks/useAuth';

import { getErrorMessage } from '@shared/utils/error';
import { SkipNav, KeyboardHelpModal } from '@shared/components/accessibility';
import { useKeyboardShortcuts, Shortcut } from '@shared/hooks/useKeyboardShortcuts';

interface NavItem {
  icon: JSX.Element;
  label: string;
  path: string;
}

const navItems: NavItem[] = [
  { icon: <ArticleOutlinedIcon />, label: 'Documents', path: ROUTE_PATHS.documents },
  {
    icon: <AutoAwesomeMotionIcon />,
    label: 'Contradictions',
    path: ROUTE_PATHS.contradictionAnalysis
  },
  { icon: <MenuBookOutlinedIcon />, label: 'Legal Research', path: ROUTE_PATHS.legalResearch },
  { icon: <GavelOutlinedIcon />, label: 'Draft Generation', path: ROUTE_PATHS.draftGeneration },
  { icon: <TranslateOutlinedIcon />, label: 'Translation', path: ROUTE_PATHS.translation },
  { icon: <HelpOutlineIcon />, label: 'Help Center', path: ROUTE_PATHS.help }
];

export const MainLayout = (): JSX.Element => {
  const navigate = useNavigate();
  const { mode, toggleMode } = useThemeMode();
  const { showToast } = useToast();
  const { logout } = useAuth();

  const modeLabel = useMemo(
    () => (mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'),
    [mode]
  );

  const [helpOpen, setHelpOpen] = useState(false);

  const shortcuts: Array<Shortcut> = useMemo(() => [
    { key: '?', shiftKey: true, description: 'Show keyboard shortcuts help', action: () => setHelpOpen(true) },
    { key: 'd', altKey: true, description: 'Go to Documents', action: () => navigate(ROUTE_PATHS.documents) },
    { key: 'a', altKey: true, description: 'Go to Contradictions', action: () => navigate(ROUTE_PATHS.contradictionAnalysis) },
    { key: 'r', altKey: true, description: 'Go to Legal Research', action: () => navigate(ROUTE_PATHS.legalResearch) },
    { key: 'g', altKey: true, description: 'Go to Draft Generation', action: () => navigate(ROUTE_PATHS.draftGeneration) },
    { key: 't', altKey: true, description: 'Go to Translation', action: () => navigate(ROUTE_PATHS.translation) },
    { key: 'h', altKey: true, description: 'Go to Help Center', action: () => navigate(ROUTE_PATHS.help) },
    { key: 'l', altKey: true, description: 'Toggle Light/Dark Mode', action: toggleMode },
    { key: 'p', altKey: true, description: 'Go to Profile', action: () => navigate(ROUTE_PATHS.profile) },
  ], [navigate, toggleMode]);

  useKeyboardShortcuts(shortcuts);

  const handleLogout = async (): Promise<void> => {
    try {
      await logout();
      showToast('You have been signed out.', { severity: 'info' });
    } catch (error: unknown) {
      showToast(getErrorMessage(error), { severity: 'warning' });
    }

    navigate(ROUTE_PATHS.login, { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <SkipNav />

      <AppBar position="sticky" elevation={0} color="transparent" sx={{ backdropFilter: 'blur(8px)' }}>
        <Toolbar sx={{ gap: 2, py: 1 }}>
          <Typography component={RouterLink} to={ROUTE_PATHS.documents} variant="h6" sx={brandStyle}>
            Nyaya-Sahayak
          </Typography>

          <Stack
            component="nav"
            direction="row"
            spacing={0.5}
            aria-label="Primary"
            sx={{ display: { xs: 'none', lg: 'flex' }, flex: 1 }}
          >
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={RouterLink}
                to={item.path}
                startIcon={item.icon}
                color="inherit"
                sx={{ textTransform: 'none', borderRadius: 999 }}
              >
                {item.label}
              </Button>
            ))}
          </Stack>

          <Tooltip title={modeLabel}>
            <Button onClick={toggleMode} color="inherit" sx={{ textTransform: 'none' }}>
              {mode === 'light' ? 'Dark Mode' : 'Light Mode'}
            </Button>
          </Tooltip>

          <Tooltip title="Profile">
            <IconButton
              component={RouterLink}
              to={ROUTE_PATHS.profile}
              aria-label="Profile"
              color="inherit"
            >
              <AccountCircleIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Logout">
            <IconButton aria-label="Logout" color="inherit" onClick={() => void handleLogout()}>
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>

        <Box
          component="nav"
          aria-label="Primary"
          sx={{
            display: { xs: 'block', lg: 'none' },
            overflowX: 'auto',
            px: 2,
            pb: 1
          }}
        >
          <Stack direction="row" spacing={1} sx={{ minWidth: 'max-content' }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={RouterLink}
                to={item.path}
                startIcon={item.icon}
                color="inherit"
                sx={{ textTransform: 'none', borderRadius: 999 }}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
        </Box>
      </AppBar>

      <Box component="main" id="main-content" role="main" sx={{ flex: 1, py: 4 }}>
        <Container maxWidth="xl">
          <Outlet />
        </Container>
      </Box>

      <KeyboardHelpModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        shortcuts={shortcuts}
      />
    </Box>
  );
};

const brandStyle = {
  color: 'text.primary',
  flexShrink: 0,
  fontFamily: '"Fraunces", serif',
  fontWeight: 700,
  letterSpacing: '0.02em',
  textDecoration: 'none'
} as const;
