package utumishiorg.example.app.tenant

import com.zaxxer.hikari.HikariConfig
import com.zaxxer.hikari.HikariDataSource
import org.jetbrains.exposed.sql.Database
import java.util.concurrent.ConcurrentHashMap

/**
 * Manages database connections for each tenant (hospital).
 * Maintains a connection pool per tenant using HikariCP.
 */
class TenantDatabaseManager(
    private val tenantRegistry: TenantRegistry
) {
    private val dataSources = ConcurrentHashMap<String, HikariDataSource>()
    private val databases = ConcurrentHashMap<String, Database>()

    /**
     * Get or create an Exposed Database connection for the given tenant.
     */
    fun getDatabase(tenantId: String): Database {
        return databases.computeIfAbsent(tenantId) { id ->
            val dataSource = getDataSource(id)
            Database.connect(dataSource)
        }
    }

    /**
     * Get or create a HikariDataSource for the tenant.
     */
    fun getDataSource(tenantId: String): HikariDataSource {
        return dataSources.computeIfAbsent(tenantId) { id ->
            val tenantConfig = tenantRegistry.getTenantConfig(id)
                ?: throw IllegalArgumentException("Tenant not found: $id")

            val hikariConfig = HikariConfig().apply {
                jdbcUrl = tenantConfig.dbUrl
                username = tenantConfig.dbUser
                password = tenantConfig.dbPassword
                maximumPoolSize = 5
                minimumIdle = 1
                idleTimeout = 300_000L // 5 minutes
                connectionTimeout = 30_000L
                maxLifetime = 1_800_000L
                isAutoCommit = true
                poolName = "HospitalPool-$id"
            }
            HikariDataSource(hikariConfig)
        }
    }

    /**
     * Close all data sources on application shutdown.
     */
    fun closeAll() {
        dataSources.values.forEach { it.close() }
        databases.clear()
        dataSources.clear()
    }

    /**
     * Close a specific tenant's dataSource (e.g., when deactivated).
     */
    fun closeTenant(tenantId: String) {
        databases.remove(tenantId)
        dataSources.remove(tenantId)?.close()
    }

    fun activeTenantCount(): Int = dataSources.size

    fun hasDataSource(tenantId: String): Boolean = dataSources.containsKey(tenantId)

    fun refreshDataSource(tenantId: String) {
        closeTenant(tenantId)
        getDataSource(tenantId)
    }
}