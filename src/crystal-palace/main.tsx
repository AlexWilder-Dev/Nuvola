import { mount } from '../shared/client'
import '../venue/venue.css'
import './crystal-palace.css'
import { VenueApp } from '../venue/App'

mount('crystal-palace', () => <VenueApp id="crystal-palace" />)
