import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConfirmModal from '../components/ConfirmModal';

describe('ConfirmModal Component', () => {
  test('does not render when isOpen is false', () => {
    const { container } = render(
      <ConfirmModal isOpen={false} title="Test Title" message="Test Message" />
    );
    expect(container.firstChild).toBeNull();
  });

  test('renders correctly when isOpen is true', () => {
    render(
      <ConfirmModal
        isOpen={true}
        title="Delete Item"
        message="Are you sure?"
        confirmLabel="Yes, Delete"
      />
    );
    expect(screen.getByText('Delete Item')).toBeInTheDocument();
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
    expect(screen.getByText('Yes, Delete')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  test('calls onConfirm when confirm button is clicked', () => {
    const onConfirmMock = jest.fn();
    render(
      <ConfirmModal
        isOpen={true}
        title="Test"
        message="Test"
        onConfirm={onConfirmMock}
      />
    );
    fireEvent.click(screen.getByText('Confirm')); // Default label
    expect(onConfirmMock).toHaveBeenCalledTimes(1);
  });

  test('calls onCancel when cancel button is clicked', () => {
    const onCancelMock = jest.fn();
    render(
      <ConfirmModal
        isOpen={true}
        title="Test"
        message="Test"
        onCancel={onCancelMock}
      />
    );
    fireEvent.click(screen.getByText('Cancel'));
    expect(onCancelMock).toHaveBeenCalledTimes(1);
  });

  test('shows loading state on confirm button', () => {
    render(
      <ConfirmModal
        isOpen={true}
        title="Test"
        message="Test"
        loading={true}
      />
    );
    expect(screen.getByText('Processing...')).toBeInTheDocument();
    expect(screen.getByText('Processing...')).toBeDisabled();
    expect(screen.getByText('Cancel')).toBeDisabled();
  });

  test('applies correct color class based on confirmColor prop', () => {
    const { rerender } = render(
      <ConfirmModal isOpen={true} title="Test" message="Test" confirmColor="red" />
    );
    // Since we use Tailwind classes mapped in the component:
    const confirmBtn = screen.getByText('Confirm');
    expect(confirmBtn.className).toMatch(/bg-red-500/);

    rerender(<ConfirmModal isOpen={true} title="Test" message="Test" confirmColor="blue" />);
    expect(screen.getByText('Confirm').className).toMatch(/bg-blue-500/);
    
    rerender(<ConfirmModal isOpen={true} title="Test" message="Test" confirmColor="yellow" />);
    expect(screen.getByText('Confirm').className).toMatch(/bg-brand-yellow/);
  });
});
