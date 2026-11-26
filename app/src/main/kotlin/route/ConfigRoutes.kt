package utumishiorg.example.app.route

import io.ktor.http.HttpStatusCode
import io.ktor.server.response.*
import io.ktor.server.routing.*
import kotlinx.serialization.Serializable
import utumishiorg.example.app.tenant.TenantRegistry
import utumishiorg.example.app.tenant.tenantId

@Serializable
data class FeaturesConfig(
    val doctorBooking: Boolean,
    val inpatientWards: Boolean,
    val pharmacyInventory: Boolean,
    val labManagement: Boolean,
    val mpesaStkPush: Boolean,
    val insuranceClaims: Boolean,
    val patientPortal: Boolean,
    val telemedicine: Boolean,
    val radiology: Boolean,
    val pharmacy: Boolean,
    val inventory: Boolean,
    val billing: Boolean,
    val reports: Boolean
)

@Serializable
data class HospitalConfigResponse(
    val tenantId: String,
    val hospitalName: String,
    val logoUrl: String,
    val primaryColor: String,
    val secondaryColor: String,
    val features: FeaturesConfig
)

fun Routing.ConfigRoutes(tenantRegistry: TenantRegistry) {
    get("/api/config") {
        val tenantId = call.tenantId()
        val hospitalConfig = tenantRegistry.getHospitalConfig(tenantId)
            ?: run {
                call.respond(HttpStatusCode.NotFound, "Tenant configuration not found")
                return@get
            }
        val features = hospitalConfig.features
        val featureConfig = FeaturesConfig(
            doctorBooking = features["doctorBooking"] as? Boolean ?: false,
            inpatientWards = features["inpatientWards"] as? Boolean ?: false,
            pharmacyInventory = features["pharmacyInventory"] as? Boolean ?: false,
            labManagement = features["labManagement"] as? Boolean ?: false,
            mpesaStkPush = features["mpesaStkPush"] as? Boolean ?: false,
            insuranceClaims = features["insuranceClaims"] as? Boolean ?: false,
            patientPortal = features["patientPortal"] as? Boolean ?: false,
            telemedicine = features["telemedicine"] as? Boolean ?: false,
            radiology = features["radiology"] as? Boolean ?: false,
            pharmacy = features["pharmacy"] as? Boolean ?: false,
            inventory = features["inventory"] as? Boolean ?: false,
            billing = features["billing"] as? Boolean ?: false,
            reports = features["reports"] as? Boolean ?: false,
        )
        val response = HospitalConfigResponse(
            tenantId = hospitalConfig.tenantId,
            hospitalName = hospitalConfig.hospitalName,
            logoUrl = hospitalConfig.logoUrl,
            primaryColor = hospitalConfig.primaryColor,
            secondaryColor = hospitalConfig.secondaryColor,
            features = featureConfig
        )
        call.respond(response)
    }
}