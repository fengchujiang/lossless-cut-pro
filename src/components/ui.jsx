import React, { memo } from 'react';

// Material 3 primitives shared across the UI.
// All interactive primitives render real <button> elements for keyboard + a11y.

export const IconButton = memo(({
  icon: Icon,
  title,
  onClick,
  active = false,
  tonal = false,
  filled = false,
  danger = false,
  size = 20,
  small = false,
  large = false,
  disabled = false,
  flat = false,
  className = '',
  style,
  ariaLabel,
  onDoubleClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
}) => (
  <button
    type="button"
    className={[
      'md-icon-btn',
      active ? 'md-active' : '',
      tonal ? 'md-tonal' : '',
      filled ? 'md-filled' : '',
      danger ? 'md-danger' : '',
      small ? 'md-sm' : '',
      large ? 'md-lg' : '',
      flat ? 'md-flat' : '',
      disabled ? 'md-disabled' : '',
      className,
    ].filter(Boolean).join(' ')}
    title={title}
    aria-label={ariaLabel || title}
    aria-pressed={active || undefined}
    disabled={disabled}
    onClick={onClick}
    onDoubleClick={onDoubleClick}
    onPointerDown={onPointerDown}
    onPointerUp={onPointerUp}
    onPointerLeave={onPointerLeave}
    onPointerCancel={onPointerCancel}
    style={style}
  >
    <Icon size={size} />
  </button>
));

export const Button = memo(({
  children,
  icon: Icon,
  onClick,
  variant = 'tonal',
  size = 'md',
  title,
  disabled = false,
  className = '',
  style,
  iconSize,
}) => (
  <button
    type="button"
    className={[
      'md-btn',
      `md-${variant}`,
      size === 'sm' ? 'md-sm' : '',
      size === 'lg' ? 'md-lg' : '',
      disabled ? 'md-disabled' : '',
      className,
    ].filter(Boolean).join(' ')}
    title={title}
    disabled={disabled}
    onClick={onClick}
    style={style}
  >
    {Icon && <span className="md-btn__icon"><Icon size={iconSize || (size === 'sm' ? 16 : 18)} /></span>}
    {children}
  </button>
));

export const Chip = memo(({
  children,
  icon: Icon,
  onClick,
  selected = false,
  primary = false,
  title,
  small = false,
  className = '',
  style,
}) => (
  <button
    type="button"
    className={[
      'md-chip',
      selected && primary ? 'md-primary-selected' : '',
      selected && !primary ? 'md-selected' : '',
      small ? 'md-sm' : '',
      className,
    ].filter(Boolean).join(' ')}
    title={title}
    aria-pressed={selected}
    onClick={onClick}
    style={style}
  >
    {Icon && <span className={`md-chip__icon${children ? '' : ' md-chip__icon--solo'}`}><Icon size={16} /></span>}
    {children}
  </button>
));

export const SelectField = memo(({
  value,
  onChange,
  options,
  title,
  placeholder,
  className = '',
  style,
  ariaLabel,
}) => (
  <select
    className={`md-select${className ? ` ${className}` : ''}`}
    value={value}
    title={title}
    aria-label={ariaLabel || title}
    onChange={onChange}
    style={style}
  >
    {placeholder != null && <option value="" disabled>{placeholder}</option>}
    {options.map((opt) => (
      <option key={String(opt.value)} value={String(opt.value)}>{opt.label}</option>
    ))}
  </select>
));

export const Divider = memo(({ vertical = false, style }) => (
  <div className={vertical ? 'md-divider-v' : 'md-divider'} style={style} />
));

export const SegmentedControl = memo(({ options, value, onChange, style }) => (
  <div className="md-segmented" style={style}>
    {options.map((opt) => {
      const selected = String(opt.value) === String(value);
      return (
        <button
          key={String(opt.value)}
          type="button"
          className={`md-seg${selected ? ' md-seg--selected' : ''}`}
          aria-pressed={selected}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      );
    })}
  </div>
));

export const Switch = memo(({ checked, onChange, label, title, style }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label || title}
    title={title || label}
    className={`md-switch${checked ? ' md-switch--on' : ''}`}
    onClick={() => onChange(!checked)}
    style={style}
  />
));
