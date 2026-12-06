import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Chip, Switch, Button, Field, Icon } from '.';

describe('design-system ui', () => {
  it('chip exposes aria-pressed', async () => {
    const onClick = vi.fn();
    render(<Chip selected onClick={onClick}>1 hour</Chip>);
    expect(screen.getByRole('button', { name: '1 hour' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalled();
  });

  it('switch toggles', async () => {
    const onChange = vi.fn();
    render(<Switch checked={false} onChange={onChange} label="Sign-in" />);
    await userEvent.click(screen.getByRole('switch', { name: 'Sign-in' }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('button defaults to type=button and variants add classes', () => {
    render(<Button variant="danger">Remove</Button>);
    const b = screen.getByRole('button');
    expect(b).toHaveAttribute('type', 'button');
    expect(b).toHaveClass('btn-danger');
  });

  it('field links label and shows error as alert', () => {
    render(<Field label="Email" error="Enter a valid email address." />);
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.');
  });

  it('icon is decorative unless labelled', () => {
    const { container, rerender } = render(<Icon name="lock" />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    rerender(<Icon name="lock" label="Locked" />);
    expect(screen.getByRole('img', { name: 'Locked' })).toBeInTheDocument();
  });
});
