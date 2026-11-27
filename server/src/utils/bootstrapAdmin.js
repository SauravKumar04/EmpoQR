import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { config } from '../config.js';

// Lets managed hosts provision the initial administrator without an interactive shell.
// This only runs when both deployment environment variables are intentionally supplied.
export async function bootstrapAdmin() {
  if (!config.adminEmail || !config.adminPassword) return;

  const email = config.adminEmail.trim().toLowerCase();
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    await User.create({ name: 'Administrator', email, password: await bcrypt.hash(config.adminPassword, 12) });
    console.log('Initial administrator provisioned.');
    return;
  }

  // Synchronize only this explicitly configured bootstrap account. This also lets a
  // deployment reset a forgotten initial-admin password without a server shell.
  if (!(await bcrypt.compare(config.adminPassword, user.password))) {
    user.password = await bcrypt.hash(config.adminPassword, 12);
    await user.save();
    console.log('Initial administrator credentials synchronized.');
  }
}
