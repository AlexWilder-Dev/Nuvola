import { mount } from '../shared/client'
import '../venue/venue.css'
import './croydon.css'
import { VenueApp } from '../venue/App'

mount('croydon', () => <VenueApp id="croydon" />)
