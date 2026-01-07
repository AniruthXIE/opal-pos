const path = require('path');

module.exports = (options, webpack) => {
  return {
    ...options,
    resolve: {
      ...options.resolve,
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@common': path.resolve(__dirname, 'src/common'),
        '@modules': path.resolve(__dirname, 'src/modules'),
        '@config': path.resolve(__dirname, 'src/config'),
      },
    },
    externals: [
      'bcrypt',
      'ioredis',
      'pg',
      'typeorm',
    ],
  };
};
