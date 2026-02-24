import { v4 as uuidv4 } from 'uuid';
import { Module, ModuleRegistration } from '../types';

/**
 * ModuleRegistry - Manages module registration and lifecycle
 */
export class ModuleRegistry {
  private modules: Map<string, Module> = new Map();
  private heartbeatTimeout: number = 60000; // 60 seconds

  /**
   * Register a new module
   */
  register(registration: ModuleRegistration): Module {
    const module: Module = {
      id: uuidv4(),
      name: registration.name,
      description: registration.description,
      capabilities: registration.capabilities,
      status: 'active',
      registeredAt: new Date(),
      lastHeartbeat: new Date(),
      metadata: registration.metadata || {}
    };

    this.modules.set(module.id, module);
    console.log(`[ModuleRegistry] Module registered: ${module.name} (${module.id})`);

    return module;
  }

  /**
   * Unregister a module
   */
  unregister(moduleId: string): boolean {
    const module = this.modules.get(moduleId);
    if (!module) {
      return false;
    }

    this.modules.delete(moduleId);
    console.log(`[ModuleRegistry] Module unregistered: ${module.name} (${moduleId})`);
    return true;
  }

  /**
   * Get a module by ID
   */
  getModule(moduleId: string): Module | undefined {
    return this.modules.get(moduleId);
  }

  /**
   * Get all registered modules
   */
  getAllModules(): Module[] {
    return Array.from(this.modules.values());
  }

  /**
   * Get modules by capability
   */
  getModulesByCapability(capability: string): Module[] {
    return this.getAllModules().filter(module =>
      module.capabilities.includes(capability) && module.status === 'active'
    );
  }

  /**
   * Update module heartbeat
   */
  heartbeat(moduleId: string): boolean {
    const module = this.modules.get(moduleId);
    if (!module) {
      return false;
    }

    module.lastHeartbeat = new Date();
    if (module.status === 'inactive') {
      module.status = 'active';
      console.log(`[ModuleRegistry] Module reactivated: ${module.name} (${moduleId})`);
    }

    return true;
  }

  /**
   * Update module status
   */
  updateStatus(moduleId: string, status: Module['status']): boolean {
    const module = this.modules.get(moduleId);
    if (!module) {
      return false;
    }

    module.status = status;
    console.log(`[ModuleRegistry] Module status updated: ${module.name} -> ${status}`);
    return true;
  }

  /**
   * Check for stale modules (no heartbeat)
   */
  checkStaleModules(): void {
    const now = Date.now();

    this.modules.forEach(module => {
      if (module.lastHeartbeat) {
        const timeSinceHeartbeat = now - module.lastHeartbeat.getTime();
        if (timeSinceHeartbeat > this.heartbeatTimeout && module.status === 'active') {
          module.status = 'inactive';
          console.warn(
            `[ModuleRegistry] Module marked inactive due to stale heartbeat: ${module.name} (${module.id})`
          );
        }
      }
    });
  }

  /**
   * Get registry statistics
   */
  getStats() {
    const modules = this.getAllModules();
    return {
      total: modules.length,
      active: modules.filter(m => m.status === 'active').length,
      inactive: modules.filter(m => m.status === 'inactive').length,
      error: modules.filter(m => m.status === 'error').length
    };
  }

  /**
   * Search modules by name or description
   */
  search(query: string): Module[] {
    const lowerQuery = query.toLowerCase();
    return this.getAllModules().filter(
      module =>
        module.name.toLowerCase().includes(lowerQuery) ||
        module.description.toLowerCase().includes(lowerQuery)
    );
  }
}
