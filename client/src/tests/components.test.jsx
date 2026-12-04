import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { BiosignalMonitor } from '../components/BiosignalMonitor.jsx';
import { EmptyState } from '../components/Skeleton.jsx';

describe('SMILE Lab UI Components', () => {
  it('renders the clinical BiosignalMonitor with channel toggles and chest X-ray ROI scan', () => {
    render(<BiosignalMonitor />);
    expect(screen.getByText(/SMILe Telemetry Monitor/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /All channels/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sEMG/i })).toBeInTheDocument();
    expect(screen.getByText(/Region of interest/i)).toBeInTheDocument();
    expect(screen.getByText(/flagged/i)).toBeInTheDocument();
  });

  it('renders EmptyState title and description', () => {
    render(
      <EmptyState
        title="No matching papers"
        description="Adjust filters to view more publications."
      />,
    );
    expect(screen.getByText('No matching papers')).toBeInTheDocument();
    expect(screen.getByText('Adjust filters to view more publications.')).toBeInTheDocument();
  });
});
