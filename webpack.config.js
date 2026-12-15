const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const ThemeWatcher = require('@salla.sa/twilight/watcher.js');

const asset = file => path.resolve('src/assets', file || '');
const publicPath = file => path.resolve('public', file || '');

module.exports = {
    entry: {
        app: [asset('styles/app.scss'), asset('js/app.js')],
        'product-card': asset('js/partials/product-card.js'),
        home: asset('js/home.js'),
        product: asset('js/product.js'),
        checkout: asset('js/cart.js'),
        order: asset('js/order.js'),
    },
    output: {
        path: publicPath(),
        clean: true,
        chunkFilename: '[name].[contenthash].js',
    },
    stats: {modules: false, assetsSort: 'size'},
    module: {
        rules: [
            {
                test: /\.js$/,
                exclude: /node_modules/,
                use: {
                    loader: 'babel-loader',
                    options: {
                        presets: ['@babel/preset-env'],
                        plugins: ['@babel/plugin-transform-runtime'],
                    },
                },
            },
            {
                test: /\.(s[ac]ss|css)$/,
                use: [
                    MiniCssExtractPlugin.loader,
                    {loader: 'css-loader', options: {url: false}},
                    'postcss-loader',
                    'sass-loader',
                ],
            },
        ],
    },
    plugins: [
        new ThemeWatcher(),
        new MiniCssExtractPlugin(),
        new CopyPlugin({patterns: [{from: asset('images'), to: publicPath('images')}]}),
    ],
    optimization: {
        minimizer: ['...', new CssMinimizerPlugin()],
    },
};
