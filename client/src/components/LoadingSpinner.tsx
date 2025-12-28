import './LoadingSpinner.css';

interface LoadingSpinnerProps {
  fullscreen?: boolean;
}

const LoadingSpinner = ({ fullscreen = false }: LoadingSpinnerProps) => {
  if (fullscreen) {
    return (
      <div className="loading-fullscreen">
        <div className="spinner"></div>
      </div>
    );
  }

  return <div className="spinner"></div>;
};

export default LoadingSpinner;
