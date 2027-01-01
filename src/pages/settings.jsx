import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import AiStatusCard from '../components/ai-status.jsx';
import AboutSection from '../components/settings/about-section.jsx';
import CalendarCard from '../components/settings/calendar-card.jsx';
import ContactsSection from '../components/settings/contacts-section.jsx';
import GoalSection from '../components/settings/goal-section.jsx';
import InstallCard from '../components/settings/install-card.jsx';
import NotificationsSection from '../components/settings/notifications-section.jsx';
import PasswordSection from '../components/settings/password-section.jsx';
import PauseCard from '../components/settings/pause-card.jsx';
import ProfileSection from '../components/settings/profile-section.jsx';
import RhythmSection from '../components/settings/rhythm-section.jsx';
import GarminCard from '../components/settings/garmin-card.jsx';
import TargetsSection from '../components/settings/targets-section.jsx';
import WeekSection from '../components/settings/week-section.jsx';
import { Button, Page } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import { TONES } from '../lib/tones.js';

export default function Settings() {
  const { user, logout } = useAuth();
  const { hash } = useLocation();
  const { settings } = user;

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <Page tone={TONES.settings} title="Settings" back="/" backOnPhone>
      <ProfileSection user={user} />
      <AboutSection aboutMe={settings.aboutMe} />
      <GoalSection goalText={settings.goalText} />
      <InstallCard />
      <AiStatusCard />
      <RhythmSection rhythm={settings.rhythm} />
      <WeekSection week={settings.week} />
      <TargetsSection targets={settings.targets} />
      <NotificationsSection settings={settings} />
      <ContactsSection emergencyContacts={settings.emergencyContacts} />
      <CalendarCard settings={settings} />
      <GarminCard />
      <PauseCard pauses={settings.pauses} />
      <PasswordSection />
      <Button variant="soft" onClick={logout}><LogOut className="size-5" />Sign out</Button>
    </Page>
  );
}
