'use client';

import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Divider,
  Box,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

const DRAWER_WIDTH = 240;

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

function DrawerContent() {
  const pathname = usePathname();
  const router = useRouter();
  const { role } = useAuth();
  const { lang } = useLanguage();

  const navItems = [
    { label: lang === 'en' ? 'Dashboard' : 'डैशबोर्ड', icon: <DashboardIcon />, href: '/dashboard' },
    { label: lang === 'en' ? 'My Forms' : 'मेरे फॉर्म', icon: <AssignmentIcon />, href: '/forms' },
    { label: lang === 'en' ? 'Profile' : 'प्रोफ़ाइल', icon: <PersonIcon />, href: '/profile' },
  ];

  return (
    <Box>
      <Toolbar />
      <Divider />
      <List>
        {navItems.map((item) => (
          <ListItem key={item.href} disablePadding>
            <ListItemButton
              selected={pathname === item.href}
              onClick={() => router.push(item.href)}
              sx={{
                '&.Mui-selected': {
                  bgcolor: 'primary.light',
                  color: 'primary.contrastText',
                  '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                },
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {role === 'admin' && (
        <>
          <Divider />
          <List>
            <ListItem disablePadding>
              <ListItemButton
                selected={pathname === '/admin'}
                onClick={() => router.push('/admin')}
                sx={{
                  '&.Mui-selected': {
                    bgcolor: 'warning.light',
                    color: 'warning.contrastText',
                    '& .MuiListItemIcon-root': { color: 'warning.contrastText' },
                  },
                }}
              >
                <ListItemIcon>
                  <AdminPanelSettingsIcon color={pathname === '/admin' ? 'inherit' : 'warning'} />
                </ListItemIcon>
                <ListItemText
                  primary={lang === 'en' ? 'Admin Panel' : 'एडमिन पैनल'}
                  primaryTypographyProps={{ fontWeight: 600, color: 'warning.dark' }}
                />
              </ListItemButton>
            </ListItem>
          </List>
        </>
      )}
    </Box>
  );
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  return (
    <Box
      component="nav"
      sx={{ width: { sm: DRAWER_WIDTH }, flexShrink: { sm: 0 } }}
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        <DrawerContent />
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
        open
      >
        <DrawerContent />
      </Drawer>
    </Box>
  );
}

export { DRAWER_WIDTH };
