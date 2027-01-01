import Swal from 'sweetalert2';
import i18n from 'i18next';

// SweetAlert2 hardcodes the English labels "OK" / "Cancel" for its default
// buttons, so confirm dialogs stayed partly English even when the rest of the
// UI was Chinese. Fill the labels in at call time (the language can be switched
// at runtime) unless the caller already supplied its own text.

const localizeParams = (params) => {
  if (!params || typeof params !== 'object') return params;
  const localized = { ...params };
  if (localized.cancelButtonText == null && localized.showCancelButton) localized.cancelButtonText = i18n.t('Cancel');
  if (localized.confirmButtonText == null && localized.showConfirmButton !== false) localized.confirmButtonText = i18n.t('OK');
  return localized;
};

const rawFire = Swal.fire;
const rawMixin = Swal.mixin;

Swal.fire = function fire(...args) {
  // Swal.fire also accepts positional args (title, text, icon); only the object
  // form carries button labels.
  const [params, ...rest] = args;
  if (params && typeof params === 'object') return rawFire.call(this, localizeParams(params), ...rest);
  return rawFire.apply(this, args);
};

Swal.mixin = function mixin(params) {
  const instance = rawMixin.call(this, params);
  const instanceFire = instance.fire;
  instance.fire = function fire(overrides, ...rest) {
    if (overrides && typeof overrides === 'object') return instanceFire.call(this, localizeParams(overrides), ...rest);
    return instanceFire.apply(this, [overrides, ...rest]);
  };
  return instance;
};

export default Swal;
