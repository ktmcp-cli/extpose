import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { getConfig, setConfig, isConfigured } from './config.js';
import {
  getExtension,
  listExtensions,
  getAnalytics,
  getPerformance,
  getReviews
} from './api.js';

const program = new Command();

// ============================================================
// Helpers
// ============================================================

function printSuccess(message) {
  console.log(chalk.green('✓') + ' ' + message);
}

function printError(message) {
  console.error(chalk.red('✗') + ' ' + message);
}

function printTable(data, columns) {
  if (!data || data.length === 0) {
    console.log(chalk.yellow('No results found.'));
    return;
  }

  const widths = {};
  columns.forEach(col => {
    widths[col.key] = col.label.length;
    data.forEach(row => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      if (val.length > widths[col.key]) widths[col.key] = val.length;
    });
    widths[col.key] = Math.min(widths[col.key], 60);
  });

  const header = columns.map(col => col.label.padEnd(widths[col.key])).join('  ');
  console.log(chalk.bold(chalk.cyan(header)));
  console.log(chalk.dim('─'.repeat(header.length)));

  data.forEach(row => {
    const line = columns.map(col => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      return val.substring(0, widths[col.key]).padEnd(widths[col.key]);
    }).join('  ');
    console.log(line);
  });

  console.log(chalk.dim(`\n${data.length} result(s)`));
}

function printJson(data) {
  console.log(JSON.stringify(data, null, 2));
}

async function withSpinner(message, fn) {
  const spinner = ora(message).start();
  try {
    const result = await fn();
    spinner.stop();
    return result;
  } catch (error) {
    spinner.stop();
    throw error;
  }
}

function requireAuth() {
  if (!isConfigured()) {
    printError('API key not configured.');
    console.log('\nRun the following to configure:');
    console.log(chalk.cyan('  extpose config set --api-key YOUR_API_KEY'));
    console.log('\nGet your API key at: https://extpose.com/api');
    process.exit(1);
  }
}

// ============================================================
// Program metadata
// ============================================================

program
  .name('extpose')
  .description(chalk.bold('Extpose CLI') + ' - Chrome extension analytics and performance tracking')
  .version('1.0.0');

// ============================================================
// CONFIG
// ============================================================

const configCmd = program.command('config').description('Manage CLI configuration');

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--api-key <key>', 'Extpose API key')
  .option('--base-url <url>', 'API base URL (default: https://api.extpose.com)')
  .action((options) => {
    if (options.apiKey) {
      setConfig('apiKey', options.apiKey);
      printSuccess('API key set');
    }
    if (options.baseUrl) {
      setConfig('baseURL', options.baseUrl);
      printSuccess('Base URL set to: ' + options.baseUrl);
    }
    if (!options.apiKey && !options.baseUrl) {
      printError('No options provided. Use --api-key or --base-url');
    }
  });

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const apiKey = getConfig('apiKey');
    const baseURL = getConfig('baseURL');
    console.log(chalk.bold('\nExtpose CLI Configuration\n'));
    console.log('API Key:  ', apiKey ? chalk.green(apiKey.substring(0, 8) + '...' + apiKey.slice(-4)) : chalk.red('not set'));
    console.log('Base URL: ', chalk.cyan(baseURL || 'https://api.extpose.com'));
    console.log('');
  });

// ============================================================
// EXTENSIONS
// ============================================================

const extensionsCmd = program.command('extensions').description('Manage Chrome extensions');

extensionsCmd
  .command('list')
  .description('List all tracked extensions')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();

    try {
      const data = await withSpinner('Fetching extensions...', () => listExtensions());

      if (options.json) {
        printJson(data);
        return;
      }

      const extensions = data.extensions || data || [];

      if (!Array.isArray(extensions)) {
        console.log(chalk.bold('\nExtensions\n'));
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nTracked Extensions\n'));
      printTable(extensions, [
        { key: 'id', label: 'Extension ID' },
        { key: 'name', label: 'Name' },
        { key: 'version', label: 'Version' },
        { key: 'users', label: 'Users', format: (v) => v ? Number(v).toLocaleString() : 'N/A' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

extensionsCmd
  .command('get <extensionId>')
  .description('Get details for a specific extension')
  .option('--json', 'Output as JSON')
  .action(async (extensionId, options) => {
    requireAuth();

    try {
      const data = await withSpinner(`Fetching extension ${extensionId}...`, () =>
        getExtension(extensionId)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nExtension Details\n'));
      console.log('ID:           ', chalk.cyan(data.id || extensionId));
      console.log('Name:         ', chalk.bold(data.name || 'N/A'));
      console.log('Version:      ', data.version || 'N/A');
      console.log('Users:        ', data.users ? chalk.green(Number(data.users).toLocaleString()) : 'N/A');
      console.log('Rating:       ', data.rating ? chalk.yellow(data.rating + ' ★') : 'N/A');
      console.log('Reviews:      ', data.reviewCount ? Number(data.reviewCount).toLocaleString() : 'N/A');
      console.log('Category:     ', data.category || 'N/A');
      console.log('Last Updated: ', data.lastUpdated || 'N/A');
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// ANALYTICS
// ============================================================

program
  .command('analytics <extensionId>')
  .description('Get analytics data for an extension')
  .option('--time-range <range>', 'Time range (7d, 30d, 90d, 1y)')
  .option('--start-date <date>', 'Start date (YYYY-MM-DD)')
  .option('--end-date <date>', 'End date (YYYY-MM-DD)')
  .option('--metrics <metrics>', 'Comma-separated metrics to fetch')
  .option('--json', 'Output as JSON')
  .action(async (extensionId, options) => {
    requireAuth();

    try {
      const queryOptions = {};
      if (options.timeRange) queryOptions.timeRange = options.timeRange;
      if (options.startDate) queryOptions.startDate = options.startDate;
      if (options.endDate) queryOptions.endDate = options.endDate;
      if (options.metrics) queryOptions.metrics = options.metrics;

      const data = await withSpinner('Fetching analytics...', () =>
        getAnalytics(extensionId, queryOptions)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nExtension Analytics\n'));
      console.log('Extension:    ', chalk.cyan(extensionId));
      console.log('Time Range:   ', options.timeRange || 'default');
      console.log('');

      if (data.metrics) {
        console.log(chalk.bold('Metrics:\n'));
        Object.entries(data.metrics).forEach(([key, value]) => {
          const formatted = typeof value === 'number' ? value.toLocaleString() : value;
          console.log(`${key.padEnd(20)}: ${chalk.green(formatted)}`);
        });
        console.log('');
      }

      if (data.timeSeries && Array.isArray(data.timeSeries) && data.timeSeries.length > 0) {
        console.log(chalk.bold('Time Series:\n'));
        printTable(data.timeSeries.slice(0, 10), [
          { key: 'date', label: 'Date' },
          { key: 'users', label: 'Users', format: (v) => v ? Number(v).toLocaleString() : '0' },
          { key: 'installs', label: 'Installs', format: (v) => v ? Number(v).toLocaleString() : '0' }
        ]);
      } else {
        printJson(data);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// PERFORMANCE
// ============================================================

program
  .command('performance <extensionId>')
  .description('Get performance metrics for an extension')
  .option('--time-range <range>', 'Time range (7d, 30d, 90d, 1y)')
  .option('--start-date <date>', 'Start date (YYYY-MM-DD)')
  .option('--end-date <date>', 'End date (YYYY-MM-DD)')
  .option('--json', 'Output as JSON')
  .action(async (extensionId, options) => {
    requireAuth();

    try {
      const queryOptions = {};
      if (options.timeRange) queryOptions.timeRange = options.timeRange;
      if (options.startDate) queryOptions.startDate = options.startDate;
      if (options.endDate) queryOptions.endDate = options.endDate;

      const data = await withSpinner('Fetching performance metrics...', () =>
        getPerformance(extensionId, queryOptions)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nPerformance Metrics\n'));
      console.log('Extension:    ', chalk.cyan(extensionId));
      console.log('Time Range:   ', options.timeRange || 'default');
      console.log('');

      if (data.performance) {
        console.log(chalk.bold('Performance:\n'));
        Object.entries(data.performance).forEach(([key, value]) => {
          const formatted = typeof value === 'number' ? value.toLocaleString() : value;
          console.log(`${key.padEnd(25)}: ${chalk.green(formatted)}`);
        });
        console.log('');
      } else {
        printJson(data);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// REVIEWS
// ============================================================

program
  .command('reviews <extensionId>')
  .description('Get reviews for an extension')
  .option('--rating <rating>', 'Filter by rating (1-5)')
  .option('--limit <limit>', 'Number of reviews to fetch', '10')
  .option('--offset <offset>', 'Offset for pagination', '0')
  .option('--sort-by <field>', 'Sort by field (date, rating, helpful)')
  .option('--json', 'Output as JSON')
  .action(async (extensionId, options) => {
    requireAuth();

    try {
      const queryOptions = {
        limit: options.limit,
        offset: options.offset
      };
      if (options.rating) queryOptions.rating = options.rating;
      if (options.sortBy) queryOptions.sortBy = options.sortBy;

      const data = await withSpinner('Fetching reviews...', () =>
        getReviews(extensionId, queryOptions)
      );

      if (options.json) {
        printJson(data);
        return;
      }

      const reviews = data.reviews || data || [];

      if (!Array.isArray(reviews)) {
        console.log(chalk.bold('\nReviews\n'));
        printJson(data);
        return;
      }

      console.log(chalk.bold('\nExtension Reviews\n'));
      console.log('Extension: ', chalk.cyan(extensionId));
      console.log('Total:     ', data.total || reviews.length);
      console.log('');

      reviews.forEach((review, idx) => {
        const stars = '★'.repeat(review.rating || 0) + '☆'.repeat(5 - (review.rating || 0));
        console.log(chalk.bold(`Review ${idx + 1}`) + chalk.yellow(` ${stars}`));
        console.log(chalk.dim(`By ${review.author || 'Anonymous'} on ${review.date || 'N/A'}`));
        console.log(review.text || 'No comment');
        if (review.helpful) {
          console.log(chalk.dim(`${review.helpful} found helpful`));
        }
        console.log('');
      });

      if (reviews.length === 0) {
        console.log(chalk.yellow('No reviews found.'));
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// Parse
// ============================================================

program.parse(process.argv);

if (process.argv.length <= 2) {
  program.help();
}
