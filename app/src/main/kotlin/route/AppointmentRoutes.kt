package utumishiorg.example.app.route

import io.ktor.http.HttpStatusCode
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import utumishiorg.example.app.model.Appointment
import utumishiorg.example.app.model.enums.AppointmentStatus
import utumishiorg.example.app.service.AppointmentService
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter

data class AppointmentRequest(
    val patientId: Int,
    val doctorId: Int,
    val dateTime: String,
    val notes: String = ""
)

data class AppointmentResponse(
    val id: Int,
    val patientId: Int,
    val doctorId: Int,
    val dateTime: String,
    val status: String,
    val notes: String
)

private fun toResponse(appointment: Appointment): AppointmentResponse {
    return AppointmentResponse(
        id = appointment.id,
        patientId = appointment.patientId,
        doctorId = appointment.doctorId,
        dateTime = appointment.dateTime.toString(),
        status = appointment.status.name,
        notes = appointment.notes
    )
}

fun Routing.AppointmentRoutes(appointmentService: AppointmentService) {
    // GET /appointments - list all appointments
    get("/appointments") {
        val appointments = appointmentService.getAllAppointments()
        call.respond(appointments.map { toResponse(it) })
    }

    // GET /appointments/{id} - get appointment by ID
    get("/appointments/{id}") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid appointment ID")
                return@get
            }
        val appointment = appointmentService.findById(id)
        if (appointment != null) {
            call.respond(toResponse(appointment))
        } else {
            call.respond(HttpStatusCode.NotFound, "Appointment with ID $id not found")
        }
    }

    // POST /appointments - schedule a new appointment
    post("/appointments") {
        val request = call.receive<AppointmentRequest>()
        val dateTime = try {
            LocalDateTime.parse(request.dateTime, DateTimeFormatter.ISO_LOCAL_DATE_TIME)
        } catch (e: Exception) {
            call.respond(HttpStatusCode.BadRequest, "Invalid dateTime format. Use ISO 8601 (e.g., 2026-11-25T14:30:00)")
            return@post
        }
        val result = appointmentService.scheduleAppointment(
            patientId = request.patientId,
            doctorId = request.doctorId,
            dateTime = dateTime,
            notes = request.notes
        )
        when {
            result.isSuccess -> call.respond(HttpStatusCode.Created, toResponse(result.getOrThrow()))
            else -> call.respond(HttpStatusCode.BadRequest, result.exceptionOrNull?.message ?: "Failed to schedule appointment")
        }
    }

    // PUT /appointments/{id}/complete - mark appointment as completed
    put("/appointments/{id}/complete") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid appointment ID")
                return@put
            }
        val success = appointmentService.completeAppointment(id)
        if (success) {
            call.respond(HttpStatusCode.OK, "Appointment marked as completed")
        } else {
            call.respond(HttpStatusCode.NotFound, "Appointment with ID $id not found")
        }
    }

    // PUT /appointments/{id}/cancel - cancel appointment
    put("/appointments/{id}/cancel") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid appointment ID")
                return@put
            }
        val success = appointmentService.cancelAppointment(id)
        if (success) {
            call.respond(HttpStatusCode.OK, "Appointment cancelled")
        } else {
            call.respond(HttpStatusCode.NotFound, "Appointment with ID $id not found")
        }
    }

    // PUT /appointments/{id}/reschedule - reschedule appointment
    put("/appointments/{id}/reschedule") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid appointment ID")
                return@put
            }
        val request = call.receive<AppointmentRequest>()
        val newDateTime = try {
            LocalDateTime.parse(request.dateTime, DateTimeFormatter.ISO_LOCAL_DATE_TIME)
        } catch (e: Exception) {
            call.respond(HttpStatusCode.BadRequest, "Invalid dateTime format. Use ISO 8601")
            return@put
        }
        val result = appointmentService.rescheduleAppointment(id, newDateTime)
        when {
            result.isSuccess -> call.respond(toResponse(result.getOrThrow()))
            else -> call.respond(HttpStatusCode.BadRequest, result.exceptionOrNull?.message ?: "Failed to reschedule")
        }
    }

    // DELETE /appointments/{id} - delete appointment
    delete("/appointments/{id}") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid appointment ID")
                return@delete
            }
        val removed = appointmentService.removeAppointment(id)
        if (removed) {
            call.respond(HttpStatusCode.NoContent)
        } else {
            call.respond(HttpStatusCode.NotFound, "Appointment with ID $id not found")
        }
    }

    // GET /appointments/patient/{patientId} - appointments for a patient
    get("/appointments/patient/{patientId}") {
        val patientId = call.parameters["patientId"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid patient ID")
                return@get
            }
        val appointments = appointmentService.findByPatientId(patientId)
        call.respond(appointments.map { toResponse(it) })
    }

    // GET /appointments/doctor/{doctorId} - appointments for a doctor
    get("/appointments/doctor/{doctorId}") {
        val doctorId = call.parameters["doctorId"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid doctor ID")
                return@get
            }
        val appointments = appointmentService.findByDoctorId(doctorId)
        call.respond(appointments.map { toResponse(it) })
    }

    // GET /appointments/status?status=SCHEDULED - filter by status
    get("/appointments/status") {
        val statusStr = call.parameters["status"]
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Missing 'status' query parameter")
                return@get
            }
        val status = try {
            AppointmentStatus.valueOf(statusStr.uppercase())
        } catch (e: IllegalArgumentException) {
            call.respond(HttpStatusCode.BadRequest, "Invalid status. Use: SCHEDULED, COMPLETED, CANCELLED, NO_SHOW")
            return@get
        }
        val appointments = appointmentService.findByStatus(status)
        call.respond(appointments.map { toResponse(it) })
    }
}