import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CreditCard,
  CheckCircle,
  Building2,
  Calendar,
  Clock,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import type { Appointment, Payment, Service, Office } from '../types';
import { format } from 'date-fns';

export default function PaymentPage() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [appointment, setAppointment] = useState<(Appointment & { office: Office; service: Service }) | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);

  useEffect(() => {
    if (appointmentId) {
      fetchAppointmentDetails();
    }
  }, [appointmentId]);

  async function fetchAppointmentDetails() {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          office:offices(*),
          service:services(*)
        `)
        .eq('id', appointmentId)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        toast.error('Appointment not found');
        navigate('/dashboard');
        return;
      }

      setAppointment(data as Appointment & { office: Office; service: Service });

      // Fetch payment
      const { data: paymentData } = await supabase
        .from('payments')
        .select('*')
        .eq('appointment_id', appointmentId)
        .maybeSingle();

      if (paymentData) {
        setPayment(paymentData as Payment);
      }
    } catch (error) {
      console.error('Error fetching appointment:', error);
      toast.error('Failed to load appointment');
    } finally {
      setLoading(false);
    }
  }

  const handlePayment = async () => {
    setProcessing(true);

    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      // Update payment status
      const { error: paymentError } = await supabase
        .from('payments')
        .update({
          status: 'completed',
          transaction_id: transactionId,
          paid_at: new Date().toISOString(),
        })
        .eq('appointment_id', appointmentId);

      if (paymentError) throw paymentError;

      // Update appointment status
      const { error: appointmentError } = await supabase
        .from('appointments')
        .update({ status: 'confirmed' })
        .eq('id', appointmentId);

      if (appointmentError) throw appointmentError;

      // Create notification
      await supabase.from('notifications').insert({
        user_id: appointment?.user_id,
        title: 'Appointment Confirmed',
        message: `Your appointment ${appointment?.booking_id} has been confirmed. Please arrive 15 minutes early.`,
        type: 'booking',
        reference_id: appointment?.id,
        reference_type: 'appointment',
      });

      toast.success('Payment successful!');
      navigate(`/appointment/${appointmentId}`);
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-8"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full gradient-bg flex items-center justify-center mx-auto mb-4">
            <CreditCard className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-display font-bold text-secondary-900 dark:text-white">
            Complete Payment
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400 mt-2">
            Pay the service fee to confirm your appointment
          </p>
        </div>

        {/* Appointment Details */}
        <div className="space-y-4 mb-8">
          <div className="flex items-start gap-4 p-4 rounded-xl bg-secondary-50 dark:bg-secondary-800/50">
            <Building2 className="w-6 h-6 text-primary-500 mt-1" />
            <div className="flex-1">
              <p className="text-sm text-secondary-500">Office</p>
              <p className="font-medium text-secondary-900 dark:text-white">
                {appointment?.office?.name}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-xl bg-secondary-50 dark:bg-secondary-800/50">
            <Calendar className="w-6 h-6 text-accent-500 mt-1" />
            <div className="flex-1">
              <p className="text-sm text-secondary-500">Service</p>
              <p className="font-medium text-secondary-900 dark:text-white">
                {appointment?.service?.name}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-xl bg-secondary-50 dark:bg-secondary-800/50">
            <Clock className="w-6 h-6 text-warning-500 mt-1" />
            <div className="flex-1">
              <p className="text-sm text-secondary-500">Date & Time</p>
              <p className="font-medium text-secondary-900 dark:text-white">
                {appointment && format(new Date(appointment.scheduled_date), 'EEEE, MMMM dd, yyyy')}
              </p>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">
                {appointment?.scheduled_time}
              </p>
            </div>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="p-6 rounded-xl bg-primary-50 dark:bg-primary-900/30 mb-8">
          <div className="flex items-center justify-between mb-4">
            <span className="text-secondary-600 dark:text-secondary-400">Booking ID</span>
            <span className="font-mono text-secondary-900 dark:text-white">
              {appointment?.booking_id}
            </span>
          </div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-secondary-600 dark:text-secondary-400">Service Fee</span>
            <span className="text-secondary-900 dark:text-white">
              Rs. {appointment?.service?.fee.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-secondary-600 dark:text-secondary-400">Processing Fee</span>
            <span className="text-secondary-900 dark:text-white">Rs. 0</span>
          </div>
          <div className="border-t border-primary-200 dark:border-primary-800 pt-4 mt-4">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-secondary-900 dark:text-white">
                Total Amount
              </span>
              <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                Rs. {appointment?.service?.fee.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            Payment Method
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {['UPI', 'Card', 'Net Banking'].map((method) => (
              <button
                key={method}
                className="p-4 rounded-xl border-2 border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-center"
              >
                <CreditCard className="w-6 h-6 text-primary-500 mx-auto mb-2" />
                <span className="text-sm font-medium text-secondary-900 dark:text-white">
                  {method}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Info Box */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-warning-50 dark:bg-warning-900/20 mb-8">
          <AlertCircle className="w-5 h-5 text-warning-500 mt-0.5" />
          <div className="text-sm text-warning-700 dark:text-warning-400">
            <p className="font-medium">Demo Payment</p>
            <p>
              This is a demo payment simulation. In production, this would integrate with
              Razorpay or other payment gateways.
            </p>
          </div>
        </div>

        {/* Pay Button */}
        <button
          onClick={handlePayment}
          disabled={processing}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {processing ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" />
              Pay Rs. {appointment?.service?.fee.toLocaleString()}
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
}
