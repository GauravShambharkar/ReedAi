import HtmlWebpackPlugin from 'html-webpack-plugin';
import type { Compiler, Configuration } from 'webpack';

import { rules } from './webpack.rules';
import { plugins } from './webpack.plugins';

const CSP_CONNECT_TOKEN = '__REEDAI_CSP_CONNECT__';
const PROD_CSP_CONNECT = "'none'";
const DEV_CSP_CONNECT = "'self' ws://localhost:* ws://127.0.0.1:*";

/**
 * Rewrites the CSP connect-src placeholder in emitted HTML: production builds
 * block renderer network connections entirely, while development builds allow
 * the webpack dev server / HMR websocket on localhost.
 */
class HtmlCspPlugin {
  apply(compiler: Compiler): void {
    compiler.hooks.thisCompilation.tap('HtmlCspPlugin', (compilation) => {
      const connectSrc =
        compiler.options.mode === 'production'
          ? PROD_CSP_CONNECT
          : DEV_CSP_CONNECT;

      HtmlWebpackPlugin.getCompilationHooks(compilation).beforeEmit.tap(
        'HtmlCspPlugin',
        (data) => ({
          ...data,
          html: data.html.split(CSP_CONNECT_TOKEN).join(connectSrc),
        })
      );
    });
  }
}

rules.push({
  test: /\.css$/,
  use: [
    { loader: 'style-loader' },
    { loader: 'css-loader' },
    { loader: 'postcss-loader' },
  ],
});

export const rendererConfig: Configuration = {
  // Avoid eval-based source maps so the strict script-src 'self' CSP holds
  // in development as well as packaged builds.
  devtool: 'source-map',
  module: {
    rules,
  },
  plugins: [...plugins, new HtmlCspPlugin()],
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx', '.css'],
  },
};
