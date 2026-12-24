import { MotionConfig } from 'framer-motion';
import AppRouter from './routes/Router';
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="app app-loaded"><AppRouter /></div>
    </MotionConfig>
  );
}
