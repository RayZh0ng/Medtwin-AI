/**
 * Custom Nest webpack override for dev stability.
 * Removes ForkTsCheckerWebpackPlugin to avoid checker process OOM in watch mode.
 */
module.exports = (defaultConfig) => {
  const config = { ...defaultConfig };
  const plugins = config.plugins || [];
  config.plugins = plugins.filter(
    (plugin) => plugin?.constructor?.name !== 'ForkTsCheckerWebpackPlugin'
  );
  return config;
};
