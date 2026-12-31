import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from './components/layout.jsx';
import PrivateRoute from './components/private-route.jsx';
import RouteError from './components/route-error.jsx';
import Login from './pages/login.jsx';
import Today from './pages/today.jsx';

const page = (load, props) => {
  const Page = lazy(load);
  return <Page {...props} />;
};

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    element: <PrivateRoute />,
    errorElement: <RouteError />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Today /> },
          { path: 'check-in/:moment', element: page(() => import('./pages/check-in.jsx')) },
          { path: 'plan', element: page(() => import('./pages/plan.jsx')) },
          { path: 'todo', element: page(() => import('./pages/todo.jsx')) },
          { path: 'todo/archive', element: page(() => import('./pages/todo-archive.jsx')) },
          { path: 'journal', element: page(() => import('./pages/journal.jsx')) },
          { path: 'track', element: page(() => import('./pages/track.jsx')) },
          { path: 'track/report', element: page(() => import('./pages/report.jsx')) },
          { path: 'track/habits', element: page(() => import('./pages/habits.jsx')) },
          { path: 'track/habits/:id', element: page(() => import('./pages/habit.jsx')) },
          { path: 'track/routines', element: page(() => import('./pages/routines.jsx')) },
          { path: 'track/mood', element: page(() => import('./pages/mood.jsx')) },
          { path: 'track/sleep', element: page(() => import('./pages/sleep.jsx')) },
          { path: 'track/meals', element: page(() => import('./pages/meals.jsx')) },
          { path: 'track/sports', element: page(() => import('./pages/sports.jsx')) },
          { path: 'track/friends', element: page(() => import('./pages/friends.jsx')) },
          { path: 'track/friends/:id', element: page(() => import('./pages/friend.jsx')) },
          { path: 'track/letting-go', element: page(() => import('./pages/letting-go.jsx')) },
          { path: 'track/letting-go/:id', element: page(() => import('./pages/quit.jsx')) },
          { path: 'track/notes/:list?', element: page(() => import('./pages/notes.jsx')) },
          { path: 'track/notes/:list/archive', element: page(() => import('./pages/notes.jsx'), { archive: true }) },
          // Where they were before
          ...['ideas', 'reading'].flatMap((list) => [
            { path: `track/${list}`, element: <Navigate replace to={`/track/notes/${list}`} /> },
            { path: `track/${list}/archive`, element: <Navigate replace to={`/track/notes/${list}/archive`} /> },
          ]),
          { path: 'assistant', element: page(() => import('./pages/assistant.jsx')) },
          { path: 'guide', element: page(() => import('./pages/guide.jsx')) },
          { path: 'guide/:id', element: page(() => import('./pages/guide-entry.jsx')) },
          { path: 'notifications', element: page(() => import('./pages/notifications.jsx')) },
          { path: 'settings', element: page(() => import('./pages/settings.jsx')) },
          { path: '*', element: <Navigate replace to="/" /> },
        ],
      },
    ],
  },
]);
