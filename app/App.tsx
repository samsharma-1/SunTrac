import { RouterProvider } from 'react-router';
import { router } from './routes';
import { SunTracProvider } from './context/SunTracContext';

export default function App() {
  return (
    <SunTracProvider>
      <RouterProvider router={router} />
    </SunTracProvider>
  );
}
