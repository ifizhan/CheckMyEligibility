import { neon } from '@neondatabase/serverless';
import { Resolver } from 'node:dns/promises';
import { Agent } from 'undici';

let dispatcher;

function localDnsDispatcher() {
  const servers = process.env.NEON_DNS_SERVERS;
  if (!servers) return undefined;
  if (dispatcher) return dispatcher;

  const resolver = new Resolver({ timeout: 2_000, tries: 2 });
  resolver.setServers(servers.split(',').map(server => server.trim()));
  dispatcher = new Agent({
    connect: {
      lookup(hostname, options, callback) {
        resolver.resolve4(hostname).then(addresses => {
          if (options.all) {
            callback(null, addresses.map(address => ({ address, family: 4 })));
          } else {
            callback(null, addresses[0], 4);
          }
        }, callback);
      }
    }
  });
  return dispatcher;
}

export function connectDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is missing.');
  return neon(connectionString, {
    fetchOptions: {
      signal: AbortSignal.timeout(10_000),
      dispatcher: localDnsDispatcher(),
      redirect: 'error'
    }
  });
}
