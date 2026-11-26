package utumishiorg.example.app.error

/**
 * Base sealed class for all application errors.
 * Provides consistent error handling across the application.
 */
sealed class AppError(
    open val code: String,
    open val message: String,
    open val cause: Throwable? = null
) {
    fun toException(): Exception = AppErrorException(this)
}

/**
 * Exception wrapper for AppError to allow throwing in contexts that expect Exception
 */
class AppErrorException(val error: AppError) : Exception(error.message, error.cause)

object AppErrors {

    // Authentication & Authorization Errors
    data class Unauthorized(
        override val message: String = "Authentication required",
        override val cause: Throwable? = null
    ) : AppError("UNAUTHORIZED", message, cause)

    data class Forbidden(
        override val message: String = "Access denied",
        override val cause: Throwable? = null
    ) : AppError("FORBIDDEN", message, cause)

    data class InvalidCredentials(
        override val message: String = "Invalid username or password",
        override val cause: Throwable? = null
    ) : AppError("INVALID_CREDENTIALS", message, cause)

    data class TokenExpired(
        override val message: String = "Token has expired",
        override val cause: Throwable? = null
    ) : AppError("TOKEN_EXPIRED", message, cause)

    data class InvalidToken(
        override val message: String = "Invalid or malformed token",
        override val cause: Throwable? = null
    ) : AppError("INVALID_TOKEN", message, cause)

    // Validation Errors
    data class ValidationError(
        override val message: String,
        val fieldErrors: Map<String, List<String>> = emptyMap(),
        override val cause: Throwable? = null
    ) : AppError("VALIDATION_ERROR", message, cause)

    data class InvalidInput(
        override val message: String,
        override val cause: Throwable? = null
    ) : AppError("INVALID_INPUT", message, cause)

    // Resource Errors
    data class NotFound(
        override val message: String = "Resource not found",
        override val cause: Throwable? = null
    ) : AppError("NOT_FOUND", message, cause)

    data class AlreadyExists(
        override val message: String = "Resource already exists",
        override val cause: Throwable? = null
    ) : AppError("ALREADY_EXISTS", message, cause)

    data class Conflict(
        override val message: String = "Resource conflict",
        override val cause: Throwable? = null
    ) : AppError("CONFLICT", message, cause)

    // Business Logic Errors
    data class InvalidAppointmentStatusTransition(
        override val message: String,
        val fromStatus: String,
        val toStatus: String,
        override val cause: Throwable? = null
    ) : AppError("INVALID_APPOINTMENT_STATUS_TRANSITION", message, cause)

    data class DoctorNotAvailable(
        override val message: String = "Doctor is not available at the requested time",
        override val cause: Throwable? = null
    ) : AppError("DOCTOR_NOT_AVAILABLE", message, cause)

    data class PatientNotFound(
        override val message: String = "Patient not found",
        override val cause: Throwable? = null
    ) : AppError("PATIENT_NOT_FOUND", message, cause)

    data class DoctorNotFound(
        override val message: String = "Doctor not found",
        override val cause: Throwable? = null
    ) : AppError("DOCTOR_NOT_FOUND", message, cause)

    data class AppointmentNotFound(
        override val message: String = "Appointment not found",
        override val cause: Throwable? = null
    ) : AppError("APPOINTMENT_NOT_FOUND", message, cause)

    data class SlotNotAvailable(
        override val message: String = "Time slot not available",
        override val cause: Throwable? = null
    ) : AppError("SLOT_NOT_AVAILABLE", message, cause)

    data class FeatureDisabled(
        override val message: String,
        val feature: String,
        override val cause: Throwable? = null
    ) : AppError("FEATURE_DISABLED", message, cause)

    data class InsufficientPermissions(
        override val message: String = "Insufficient permissions to perform this action",
        override val cause: Throwable? = null
    ) : AppError("INSUFFICIENT_PERMISSIONS", message, cause)

    // System Errors
    data class InternalError(
        override val message: String = "An internal error occurred",
        override val cause: Throwable? = null
    ) : AppError("INTERNAL_ERROR", message, cause)

    data class DatabaseError(
        override val message: String = "Database operation failed",
        override val cause: Throwable? = null
    ) : AppError("DATABASE_ERROR", message, cause)

    data class ExternalServiceError(
        override val message: String = "External service unavailable",
        val serviceName: String,
        override val cause: Throwable? = null
    ) : AppError("EXTERNAL_SERVICE_ERROR", message, cause)

    data class ConfigurationError(
        override val message: String = "Configuration error",
        override val cause: Throwable? = null
    ) : AppError("CONFIGURATION_ERROR", message, cause)

    data class TenantNotFound(
        override val message: String = "Tenant not found",
        override val cause: Throwable? = null
    ) : AppError("TENANT_NOT_FOUND", message, cause)

    data class TenantInactive(
        override val message: String = "Tenant is inactive",
        override val cause: Throwable? = null
    ) : AppError("TENANT_INACTIVE", message, cause)

    data class GeneralError(
        override val message: String,
        override val cause: Throwable? = null
    ) : AppError("GENERAL_ERROR", message, cause)
}

/**
 * Result monad for functional error handling.
 * Use this instead of throwing exceptions in business logic.
 */
sealed class Result<T> {
    data class Success<T>(val value: T) : Result<T>()
    
    data class Failure(val error: AppError) : Result<Nothing>()

    companion object {
        fun <T> success(value: T): Result<T> = Success(value)
        @Suppress("UNCHECKED_CAST")
        fun <T> failure(error: AppError): Result<T> = Failure(error) as Result<T>
    }

    @Suppress("UNCHECKED_CAST")
    fun <R> map(transform: (T) -> R): Result<R> = when (this) {
        is Success -> Success(transform(value))
        is Failure -> Failure(error) as Result<R>
    }

    @Suppress("UNCHECKED_CAST")
    fun <R> flatMap(transform: (T) -> Result<R>): Result<R> = when (this) {
        is Success -> transform(value)
        is Failure -> Failure(error) as Result<R>
    }

    fun onSuccess(action: (T) -> Unit): Result<T> = apply { if (this is Success) action(value) }
    fun onFailure(action: (AppError) -> Unit): Result<T> = apply { if (this is Failure) action(error) }

    val isSuccess: Boolean get() = this is Success
    val isFailure: Boolean get() = this is Failure

    fun getOrElse(default: T): T = when (this) {
        is Success -> value
        is Failure -> default
    }

    fun getOrThrow(): T = when (this) {
        is Success -> value
        is Failure -> throw error.toException()
    }

    fun exceptionOrNull(): AppError? = if (this is Failure) error else null
    val exceptionOrNull: AppError? get() = exceptionOrNull()

    fun getOrNull(): T? = when (this) {
        is Success -> value
        is Failure -> null
    }
}