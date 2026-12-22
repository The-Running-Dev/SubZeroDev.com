// Preloaded with `node --require` to run a real build with the network refused (S30.2). Any attempt to
// resolve a name other than localhost, or to open a TCP connection to anything but the loopback
// interface, is recorded in the file named by DENY_NETWORK_LOG and made to fail. Unix sockets, which
// `tsx` uses between its own processes, are left alone.
const { appendFileSync } = require("node:fs");
const net = require("node:net");
const dns = require("node:dns");

const log = process.env.DENY_NETWORK_LOG;
const refuse = (what) => {
  if (log) appendFileSync(log, what + "\n");
  const error = new Error("network refused: " + what);
  error.code = "ENETUNREACH";
  return error;
};
const loopback = (host) => host === undefined || host === "localhost" || host === "127.0.0.1" || host === "::1";

const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const first = args[0];
  const options = typeof first === "object" && first !== null ? first : { port: first, host: typeof args[1] === "string" ? args[1] : undefined };
  if (options.path === undefined && !loopback(options.host)) throw refuse("connect " + options.host + ":" + options.port);
  return connect.apply(this, args);
};
const lookup = dns.lookup;
dns.lookup = function (hostname, ...rest) {
  if (!loopback(hostname)) {
    const callback = rest[rest.length - 1];
    const error = refuse("lookup " + hostname);
    if (typeof callback === "function") return process.nextTick(callback, error);
    throw error;
  }
  return lookup.call(this, hostname, ...rest);
};
